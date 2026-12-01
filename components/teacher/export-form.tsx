import { Download } from 'lucide-react-native';
import * as React from 'react';
import { Platform, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useMessage } from '@/components/ui/message-bar';
import { Notice } from '@/components/ui/notice';
import { Select } from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { isApiError } from '@/lib/api/client';
import { reportsApi, type ExportFormat } from '@/lib/api/reports';
import type { ClassDate } from '@/lib/api/teacher';
import type { UUID } from '@/lib/api/types';
import { formatDate, formatDateWithWeekday } from '@/lib/format';
import { ChoiceGroup } from './choice-group';

const FORMATS: { value: ExportFormat; label: string }[] = [
  { value: 'pdf', label: 'PDF' },
  { value: 'xlsx', label: 'Excel' },
  { value: 'csv', label: 'CSV' },
  { value: 'docx', label: 'Word' },
];

type Scope = 'all' | 'date';

export type ExportFormProps = {
  courseInfoId: UUID;
  courseCode: string;
  dates: ClassDate[];
  initialDate?: string | null;
  onDone?: () => void;
};

export function ExportForm({ courseInfoId, courseCode, dates, initialDate, onDone }: ExportFormProps) {
  const message = useMessage();
  const [format, setFormat] = React.useState<ExportFormat>('pdf');
  const [scope, setScope] = React.useState<Scope>(initialDate ? 'date' : 'all');
  const [date, setDate] = React.useState<string | null>(initialDate ?? dates[0]?.date ?? null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const chosen = FORMATS.find((item) => item.value === format)!;
  const needsDate = scope === 'date' && !date;

  async function download() {
    setBusy(true);
    setError(null);
    try {
      await reportsApi.download(courseInfoId, { format, date: scope === 'date' ? date : null });
      const what = scope === 'date' && date ? `${courseCode}, ${formatDate(date)}` : courseCode;
      message.success(Platform.OS === 'web' ? `Downloaded ${chosen.label} (${what}).` : `${chosen.label} ready (${what}).`);
      onDone?.();
    } catch (caught) {
      setError(isApiError(caught) ? caught.message : 'Export failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View className="gap-4">
      <View className="gap-2">
        <Text weight="semibold">Format</Text>
        <ChoiceGroup<ExportFormat> label="File format" value={format} onChange={setFormat} choices={FORMATS} />
      </View>

      <View className="gap-2">
        <Text weight="semibold">Scope</Text>
        <ChoiceGroup<Scope>
          label="Scope"
          value={scope}
          onChange={setScope}
          choices={[
            { value: 'all', label: 'Whole course' },
            { value: 'date', label: 'One date' },
          ]}
        />
        {scope === 'date' ? (
          dates.length ? (
            <Select<string>
              label="Date"
              value={date}
              onChange={setDate}
              options={dates.map((item) => ({
                value: item.date,
                label: formatDateWithWeekday(item.date),
                description: `${item.present}/${item.total}`,
              }))}
            />
          ) : (
            <Notice tone="info" message="No classes recorded yet." />
          )
        ) : null}
      </View>

      {error ? <Notice tone="error" message={error} live /> : null}

      <Button
        label={Platform.OS === 'web' ? 'Download' : 'Export'}
        variant="primary"
        icon={Download}
        loading={busy}
        disabled={needsDate}
        onPress={download}
      />
    </View>
  );
}

export type ExportDialogProps = Omit<ExportFormProps, 'onDone'> & { open: boolean; onClose: () => void };

export function ExportDialog({ open, onClose, ...form }: ExportDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={`Export ${form.courseCode}`}>
      <View className="pb-5">{open ? <ExportForm {...form} onDone={onClose} /> : null}</View>
    </Dialog>
  );
}
