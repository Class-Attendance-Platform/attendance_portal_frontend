import { Download, FileSpreadsheet, FileUp, RefreshCw, Upload } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { canSaveFiles, saveTextFile, toCsv } from '@/components/admin/files';
import { FormError } from '@/components/admin/parts';
import { keepChoice } from '@/components/admin/rules';
import {
  Button,
  Dialog,
  Icon,
  ListRow,
  LoadingState,
  Notice,
  Pagination,
  Pill,
  Select,
  Text,
  useConfirm,
  useMessage,
  usePagination,
} from '@/components/ui';
import { adminApi, ApiError, type ImportResult, type Semester } from '@/lib/api';
import { toApiError } from '@/lib/api/client';
import { todayISO } from '@/lib/dates';
import { plural } from '@/lib/format';

const SAMPLE = [
  ['student_id', 'name', 'email', 'level', 'semester'],
  ['2302001', 'Ayesha Rahman', 'ayesha.rahman@example.com', 'Third', 'I'],
  ['2302002', 'Tanvir Hasan', 'tanvir.hasan@example.com', '3', '1'],
];

export type ChosenImportFile = { blob: Blob; name: string; size: number };

export function chooseImportFile(): Promise<ChosenImportFile | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    input.style.display = 'none';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      input.remove();
      resolve(file ? { blob: file, name: file.name, size: file.size } : null);
    });
    input.addEventListener('cancel', () => {
      input.remove();
      resolve(null);
    });
    document.body.appendChild(input);
    input.click();
  });
}

const fileSize = (bytes: number) =>
  bytes < 1024 ? `${bytes} bytes` : bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function CreatedRowsList({ rows }: { rows: NonNullable<ImportResult['created']> }) {
  const { page, setPage, pageSize, setPageSize, totalPages, pagedItems } = usePagination(rows, { pageSize: 10 });
  return (
    <View className="overflow-hidden rounded-control border border-border">
      <View role="list" accessibilityLabel="New accounts and temporary passwords">
        {pagedItems.map((row, index) => (
          <ListRow key={row.student_id} divider={index > 0} title={row.email} subtitle={`Student ID ${row.student_id}`}>
            <Text selectable weight="semibold" tabular>
              {row.temporary_password}
            </Text>
          </ListRow>
        ))}
      </View>
      {rows.length > pageSize ? (
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={rows.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[10, 25, 50]}
          itemLabel="accounts"
        />
      ) : null}
    </View>
  );
}

function fileProblem(problem: ApiError): ApiError {
  if (problem.code !== 'network_error') return problem;
  return new ApiError("Couldn't send the file. If you changed it after choosing it, choose it again; otherwise check your connection.", {
    status: 0,
    code: 'network_error',
  });
}

export function StudentImportDialog({
  file: initialFile,
  onClose,
  onImported,
}: {
  file: ChosenImportFile | null;
  onClose: () => void;
  onImported: () => void;
}) {
  const confirm = useConfirm();
  const message = useMessage();

  const [semesters, setSemesters] = React.useState<Semester[] | null>(null);
  const [semestersError, setSemestersError] = React.useState<ApiError | null>(null);
  const [file, setFile] = React.useState<ChosenImportFile | null>(initialFile);
  const [semesterId, setSemesterId] = React.useState('');
  const [semesterGone, setSemesterGone] = React.useState<string | null>(null);
  const [preview, setPreview] = React.useState<ImportResult | null>(null);
  const [applied, setApplied] = React.useState<ImportResult | null>(null);
  const [appliedSemester, setAppliedSemester] = React.useState<string | null>(null);
  const [checking, setChecking] = React.useState(false);
  const [applying, setApplying] = React.useState(false);
  const [error, setError] = React.useState<ApiError | null>(null);
  const [applyError, setApplyError] = React.useState<ApiError | null>(null);
  const [downloaded, setDownloaded] = React.useState(false);

  const requestRef = React.useRef(0);
  const chosenLabel = React.useRef<string | null>(null);
  chosenLabel.current = semesters?.find((row) => row.id === semesterId)?.label ?? chosenLabel.current;

  const open = !!initialFile;
  const busy = checking || applying;

  const check = React.useCallback(async (current: ChosenImportFile) => {
    const id = ++requestRef.current;
    setChecking(true);
    setPreview(null);
    setError(null);
    setApplyError(null);
    try {
      const result = await adminApi.importStudents({ file: { blob: current.blob, name: current.name } });
      if (id === requestRef.current) setPreview(result);
    } catch (caught) {
      if (id === requestRef.current) {
        setPreview(null);
        setError(fileProblem(toApiError(caught)));
      }
    } finally {
      if (id === requestRef.current) setChecking(false);
    }
  }, []);

  React.useEffect(() => {
    if (!initialFile) {
      requestRef.current += 1;
      setFile(null);
      return;
    }
    setFile(initialFile);
    setSemesterId('');
    setSemesterGone(null);
    setApplied(null);
    setAppliedSemester(null);
    setApplying(false);
    setApplyError(null);
    setDownloaded(false);
    setSemestersError(null);

    let active = true;
    adminApi
      .semesters('active')
      .then((res) => {
        if (active) setSemesters(res.semesters);
      })
      .catch((caught) => {
        if (active) setSemestersError(toApiError(caught));
      });

    void check(initialFile);
    return () => {
      active = false;
    };
  }, [initialFile, check]);

  React.useEffect(() => {
    const offered = semesters?.map((row) => row.id);
    if (!offered || applied || keepChoice(semesterId, offered, '') === semesterId) return;
    setSemesterGone(chosenLabel.current ?? 'The chosen semester');
    setSemesterId('');
  }, [semesters, applied, semesterId]);

  const chooseSemester = (id: string) => {
    setSemesterGone(null);
    setSemesterId(id);
  };

  const keepPasswords = applying || !!applied?.created?.length;
  const discardPasswords = applying
    ? {
        title: 'Close while the students are added?',
        message:
          "Their temporary passwords come back only here. If you close now, each new student's password has to be reset one by one.",
        confirmLabel: 'Close anyway',
        cancelLabel: 'Stay',
      }
    : {
        title: 'Close without the passwords?',
        message:
          "The temporary passwords are not shown again. Without them, each new student's password has to be reset one by one.",
        confirmLabel: 'Close anyway',
        cancelLabel: 'Stay',
      };

  async function pickAnother() {
    if (keepPasswords && !downloaded && !(await confirm({ ...discardPasswords, confirmLabel: 'Import another file', destructive: true }))) {
      return;
    }
    const chosen = await chooseImportFile();
    if (!chosen) return;
    setFile(chosen);
    setApplied(null);
    setAppliedSemester(null);
    setDownloaded(false);
    void check(chosen);
  }

  async function apply() {
    if (!file || !preview || !preview.summary.create) return;
    const semester = semesters?.find((row) => row.id === semesterId);
    const id = requestRef.current;
    setApplying(true);
    setApplyError(null);
    try {
      const result = await adminApi.importStudents({
        file: { blob: file.blob, name: file.name },
        apply: true,
        semesterId: semester?.id,
      });
      if (id !== requestRef.current) return;
      setAppliedSemester(semester?.label ?? null);
      setApplied(result);
      setDownloaded(false);
      setPreview(null);
      message.success(`${plural(result.created?.length ?? 0, 'student')} added.`);
      if (result.created?.length) onImported();
    } catch (caught) {
      if (id !== requestRef.current) return;
      const problem = fileProblem(toApiError(caught));
      if (problem.code === 'conflict') {
        message.error(problem.message);
        void check(file);
      } else {
        setApplyError(problem);
      }
    } finally {
      if (id === requestRef.current) setApplying(false);
    }
  }

  function downloadPasswords() {
    if (!applied) return;
    const created = applied.created ?? [];
    saveTextFile(
      `new-student-passwords-${todayISO()}.csv`,
      toCsv(
        ['student_id', 'email', 'temporary_password'],
        created.map((row) => [row.student_id, row.email, row.temporary_password])
      )
    );
    setDownloaded(true);
  }

  async function requestClose() {
    if (applying) return;
    if (keepPasswords && !downloaded) {
      const ok = await confirm({ ...discardPasswords, destructive: true });
      if (!ok) return;
    }
    onClose();
  }

  const createdRows = applied?.created ?? [];
  const errorRows = preview?.rows.filter((row) => row.status === 'error') ?? [];
  const semesterOptions = [
    { label: "Don't add to a semester", value: '' },
    ...(semesters ?? []).map((row) => ({
      label: row.label,
      value: row.id,
      description: `${plural(row.student_count, 'student')} now`,
    })),
  ];

  const title = applied ? 'Students added' : 'Import students';
  const description = applied
    ? createdRows.length
      ? `${plural(createdRows.length, 'account')} created${appliedSemester ? ` and added to ${appliedSemester}` : ''}.`
      : 'No accounts were added.'
    : undefined;

  const actions = applied ? (
    <>
      {canSaveFiles && createdRows.length ? (
        <Button
          label="Download CSV"
          variant={downloaded ? 'secondary' : 'primary'}
          icon={Download}
          onPress={downloadPasswords}
        />
      ) : null}
      <Button
        label="Done"
        variant={downloaded || !createdRows.length || !canSaveFiles ? 'primary' : 'secondary'}
        onPress={requestClose}
      />
    </>
  ) : (
    <>
      <Button label="Cancel" onPress={requestClose} disabled={applying} />
      <Button
        label={preview ? (preview.summary.create ? `Add ${plural(preview.summary.create, 'student')}` : 'Nothing to add') : 'Add students'}
        variant="primary"
        icon={Upload}
        disabled={!preview || !preview.summary.create || checking}
        loading={applying}
        onPress={apply}
      />
    </>
  );

  return (
    <Dialog
      open={open}
      onClose={requestClose}
      title={title}
      description={description}
      size="md"
      dismissable={!applying && !(keepPasswords && !downloaded)}
      actions={actions}
    >
      {applied ? (
        <View className="gap-4">
          {createdRows.length ? (
            <>
              <Notice
                tone="warn"
                title="Shown only once"
                message={
                  canSaveFiles
                    ? 'Download these temporary passwords now — they are not shown again.'
                    : 'Note these temporary passwords now — they are not shown again.'
                }
              />
              <CreatedRowsList rows={createdRows} />
            </>
          ) : (
            <Text tone="muted">Every row already existed or had an error.</Text>
          )}
        </View>
      ) : file ? (
        <View className="gap-4">
          <View className="flex-row items-center justify-between gap-2 rounded-control border border-border bg-bg px-3 py-2">
            <View className="min-w-0 flex-1 flex-row items-center gap-2">
              <Icon as={FileSpreadsheet} size={18} color="primary" />
              <Text weight="semibold" numberOfLines={1} className="shrink">
                {file.name}
              </Text>
              <Text variant="small" tone="muted">
                {fileSize(file.size)}
              </Text>
            </View>
            <Button label="Change" variant="quiet" compact icon={FileUp} onPress={pickAnother} disabled={busy} />
          </View>

          <Select
            label="Semester"
            value={semesterId}
            options={semesterOptions}
            onChange={chooseSemester}
            disabled={busy}
            hint={semestersError ? `Couldn't load semesters: ${semestersError.message}` : 'Optional.'}
          />
          {semesterGone ? (
            <Notice tone="warn" message={`${semesterGone} is no longer active. Choose another semester or leave it empty.`} />
          ) : null}

          {checking ? (
            <LoadingState label="Checking file…" />
          ) : error ? (
            <View className="gap-3">
              <FormError error={error} />
              <View className="flex-row flex-wrap gap-2">
                <Button label="Try again" icon={RefreshCw} onPress={() => void check(file)} />
                {canSaveFiles ? (
                  <Button
                    label="Sample CSV"
                    variant="quiet"
                    icon={Download}
                    onPress={() => saveTextFile('sample-students.csv', toCsv(SAMPLE[0], SAMPLE.slice(1)))}
                  />
                ) : null}
              </View>
            </View>
          ) : preview ? (
            <View className="gap-3">
              {preview.rows.length === 0 ? (
                <Text tone="muted">The file has no student rows.</Text>
              ) : (
                <View className="flex-row flex-wrap gap-2">
                  <Pill label={`${preview.summary.create} to add`} tone={preview.summary.create ? 'present' : 'neutral'} />
                  {preview.summary.exists ? <Pill label={`${preview.summary.exists} already exist`} tone="neutral" /> : null}
                  {preview.summary.error ? <Pill label={`${preview.summary.error} with errors`} tone="absent" /> : null}
                </View>
              )}

              {errorRows.length ? (
                <View className="gap-1.5 rounded-control border border-border bg-bg p-3">
                  {errorRows.slice(0, 5).map((row) => (
                    <Text key={row.row} variant="small" tone="absent">
                      Row {row.row}: {row.errors.join(', ')}
                    </Text>
                  ))}
                  {errorRows.length > 5 ? (
                    <Text variant="small" tone="muted">
                      +{errorRows.length - 5} more rows with errors
                    </Text>
                  ) : null}
                  {canSaveFiles ? (
                    <View className="items-start pt-1">
                      <Button
                        label="Download sample CSV"
                        variant="quiet"
                        compact
                        icon={Download}
                        onPress={() => saveTextFile('sample-students.csv', toCsv(SAMPLE[0], SAMPLE.slice(1)))}
                      />
                    </View>
                  ) : null}
                </View>
              ) : null}

              <FormError error={applyError} />
            </View>
          ) : null}
        </View>
      ) : null}
    </Dialog>
  );
}
