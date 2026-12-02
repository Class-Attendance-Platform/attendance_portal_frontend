import { Link } from 'expo-router';
import { Check, Copy, Maximize, Plus, WifiOff } from 'lucide-react-native';
import * as React from 'react';
import { Platform, Share, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useConfirm } from '@/components/ui/confirm-dialog';
import { Icon } from '@/components/ui/icon';
import { useMessage } from '@/components/ui/message-bar';
import { Notice } from '@/components/ui/notice';
import { Pill } from '@/components/ui/pill';
import { ProgressBar } from '@/components/ui/progress-bar';
import { LoadingState } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { isApiError } from '@/lib/api/client';
import { SESSION_ERRORS, type LiveSession } from '@/lib/api/sessions';
import type { UUID } from '@/lib/api/types';
import { formatCode, formatCountdown, formatTime } from '@/lib/format';
import { colors } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { liveHref, methodLabel } from './labels';
import { enterFullScreen } from './live-screen';
import type { LiveSessionState } from './use-live-session';

const SHORT_LIST = 8;

async function copyText(text: string): Promise<'copied' | 'shared'> {
  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return 'copied';
      } catch {
        // Fall through to execCommand fallback (e.g. non-HTTPS origin)
      }
    }
    if (typeof document !== 'undefined') {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      if (ok) return 'copied';
    }
    throw new Error('Clipboard unavailable');
  }
  await Share.share({ message: text, url: text });
  return 'shared';
}

const errorText = (caught: unknown, fallback: string) => (isApiError(caught) ? caught.message : fallback);

const isTooLong = (caught: unknown) => isApiError(caught) && caught.code === SESSION_ERRORS.tooLong;

export const CODE_EXPIRED_TEXT = "The code has expired, so students can't check in right now. Trying again…";

export type LivePanelProps = {
  session: Pick<LiveSession, 'id' | 'delivery'> & { course_info_id?: UUID };
  courseInfoId: UUID;
  live: LiveSessionState;
};

export function LivePanel({ session, courseInfoId, live }: LivePanelProps) {
  const confirm = useConfirm();
  const message = useMessage();
  const { isDesktop } = useBreakpoint();
  const [busy, setBusy] = React.useState<'extend' | 'stop' | 'cancel' | null>(null);
  const [maxed, setMaxed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const copiedTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    };
  }, []);

  const total = live.lists?.total ?? 0;
  const checkedIn = live.lists?.checked_in.length ?? 0;
  const ended = !!live.end;
  const code = live.code && !live.codeExpired ? live.code : null;

  async function extend() {
    setBusy('extend');
    try {
      await live.extend(2);
      message.success('Added 2 minutes.');
    } catch (caught) {
      if (!isTooLong(caught)) {
        message.error(errorText(caught, 'Could not add time.'));
        return;
      }
      try {
        await live.extend(1);
        setMaxed(true);
        message.success('Added 1 minute. The session is now 30 minutes long.');
      } catch (again) {
        if (isTooLong(again)) {
          setMaxed(true);
          message.info('The session is already 30 minutes long, the most it can be.');
        } else {
          message.error(errorText(again, 'Could not add time.'));
        }
      }
    } finally {
      setBusy(null);
    }
  }

  async function cancel() {
    const ok = await confirm({
      title: 'Cancel this session?',
      message: 'Nothing is saved: the check-ins so far are thrown away. You can start a new session afterwards.',
      confirmLabel: "Cancel, don't save",
      cancelLabel: 'Keep it running',
      destructive: true,
    });
    if (!ok) return;
    setBusy('cancel');
    try {
      await live.cancel();
    } catch (caught) {
      message.error(errorText(caught, 'Could not cancel the session.'));
    } finally {
      setBusy(null);
    }
  }

  async function copyLink() {
    if (!code) return;
    try {
      const result = await copyText(code.check_in_url);
      if (result === 'copied') {
        setCopied(true);
        if (copiedTimer.current) clearTimeout(copiedTimer.current);
        copiedTimer.current = setTimeout(() => setCopied(false), 2000);
        message.success('Check-in link copied.');
      }
    } catch {
      message.error('Could not copy the link.');
    }
  }

  async function stop() {
    const ok = await confirm({
      title: 'End and save now?',
      message: `Check-ins close now. ${checkedIn} of ${total} checked in: everyone else is saved as absent. You can correct days later in History.`,
      confirmLabel: 'End and save',
      cancelLabel: 'Keep it running',
    });
    if (!ok) return;
    setBusy('stop');
    try {
      await live.stop();
    } catch (caught) {
      message.error(errorText(caught, 'Could not save the session.'));
    } finally {
      setBusy(null);
    }
  }

  const qrSize = isDesktop ? 184 : 168;

  return (
    <Card className="gap-4" accessibilityLabel="Live session">
      <View className="flex-row flex-wrap items-center justify-between gap-3">
        <View className="flex-row flex-wrap items-center gap-2">
          <Text variant="section">Live session</Text>
          <Pill label="Live" tone="primary" dot />
        </View>
        <Text
          weight="bold"
          tabular
          style={{ fontSize: 22, lineHeight: 28 }}
          accessibilityLabel={live.timeLeft !== null ? `${formatCountdown(live.timeLeft)} left` : 'Time left loading'}
        >
          {live.timeLeft !== null ? formatCountdown(live.timeLeft) : '–:––'}{' '}
          <Text variant="small" tone="muted">
            left
          </Text>
        </Text>
      </View>

      <View className="flex-row flex-wrap items-center gap-6">
        <View
          className="items-center justify-center rounded-control border border-border bg-surface p-2.5"
          style={{ width: qrSize + 22, height: qrSize + 22 }}
          accessible
          accessibilityLabel={live.codeExpired ? 'The check-in code has expired' : 'QR code for check-in'}
          role="img"
        >
          {code ? (
            <QRCode value={code.check_in_url} size={qrSize} color={colors.text} backgroundColor={colors.surface} ecl="M" />
          ) : live.codeExpired ? (
            <View className="items-center gap-2 px-2">
              <Icon as={WifiOff} size={32} color="warn" />
              <Text weight="semibold" tone="warnInk" align="center">
                Code expired
              </Text>
            </View>
          ) : (
            <LoadingState label="Loading the code…" className="py-0" />
          )}
        </View>
        <View className="min-w-[200px] flex-1 gap-2.5">
          <Text variant="small" tone="muted">
            Students scan the QR, or type this code
          </Text>
          <Text
            variant="code"
            tabular
            accessibilityLabel={code ? `Code ${code.code.split('').join(' ')}` : live.codeExpired ? 'Code expired' : 'Code loading'}
          >
            {code ? formatCode(code.code) : '––– –––'}
          </Text>
          <Text variant="small" tone="muted">
            The code changes every 30 seconds
          </Text>
          <View className="mt-1.5 flex-row flex-wrap items-baseline gap-1.5">
            <Text weight="bold" tabular>
              {checkedIn} of {total}
            </Text>
            <Text variant="small" tone="muted">
              checked in
            </Text>
          </View>
          <ProgressBar value={total ? (checkedIn / total) * 100 : 0} label={`${checkedIn} of ${total} checked in`} />
        </View>
      </View>

      {live.codeExpired ? (
        <Notice tone="warn" title="Connection problem" message={CODE_EXPIRED_TEXT} />
      ) : live.connectionProblem ? (
        <Notice tone="warn" message="Connection problem: the numbers may be a few seconds old. Trying again…" />
      ) : null}

      <View className="flex-row flex-wrap items-center justify-between gap-3">
        <View className="flex-row flex-wrap gap-2">
          <Button
            label={maxed ? '30 minutes reached' : '+2 min'}
            icon={maxed ? undefined : Plus}
            onPress={extend}
            loading={busy === 'extend'}
            disabled={ended || !!busy || maxed}
          />
          <Link href={liveHref(session.id, courseInfoId)} asChild>
            <Button label="Full screen" icon={Maximize} disabled={ended} onPress={enterFullScreen} />
          </Link>
          <Button
            label={copied ? 'Copied' : 'Copy link'}
            icon={copied ? Check : Copy}
            onPress={copyLink}
            disabled={ended || !code}
          />
        </View>
        <View className="flex-row flex-wrap gap-2">
          <Button
            label="Cancel, don't save"
            variant="quiet"
            destructive
            onPress={cancel}
            loading={busy === 'cancel'}
            disabled={ended || !!busy}
          />
          <Button label="End and save" variant="primary" onPress={stop} loading={busy === 'stop'} disabled={ended || !!busy} />
        </View>
      </View>
    </Card>
  );
}

function ShowAll({ count, open, onToggle }: { count: number; open: boolean; onToggle: () => void }) {
  if (count <= SHORT_LIST) return null;
  return (
    <Button
      label={open ? 'Show fewer' : `Show all (${count})`}
      variant="quiet"
      compact
      onPress={onToggle}
      accessibilityLabel={open ? 'Show fewer students' : `Show all ${count} students`}
    />
  );
}

export function WaitingList({ live }: { live: LiveSessionState }) {
  const message = useMessage();
  const [open, setOpen] = React.useState(false);
  const [marking, setMarking] = React.useState<Set<UUID>>(new Set());
  const waiting = live.lists?.not_checked_in ?? [];
  const shown = open ? waiting : waiting.slice(0, SHORT_LIST);

  async function mark(profileId: UUID, name: string) {
    setMarking((current) => new Set(current).add(profileId));
    try {
      await live.mark(profileId);
      message.success(`${name} is marked present.`);
    } catch (caught) {
      message.error(errorText(caught, `Could not mark ${name} present.`));
    } finally {
      setMarking((current) => {
        const next = new Set(current);
        next.delete(profileId);
        return next;
      });
    }
  }

  return (
    <Card
      title="Not checked in yet"
      titleNote={`(${waiting.length})`}
      actions={<ShowAll count={waiting.length} open={open} onToggle={() => setOpen((value) => !value)} />}
      padded={false}
      className="pb-2"
    >
      {!live.lists ? (
        <LoadingState />
      ) : waiting.length === 0 ? (
        <Text tone="muted" className="px-5 py-4">
          Everyone has checked in.
        </Text>
      ) : (
        <View className="mt-2">
          {shown.map((student, index) => (
            <View
              key={student.profile_id}
              className={cn('min-h-[56px] flex-row items-center justify-between gap-3 px-5 py-2', index > 0 && 'border-t border-border')}
            >
              <View className="flex-1 gap-0.5">
                <Text weight="semibold">{student.name}</Text>
                <Text variant="small" tone="muted" tabular>
                  {student.student_id}
                </Text>
              </View>
              <Button
                label="Mark present"
                compact
                accessibilityLabel={`Mark ${student.name} present`}
                loading={marking.has(student.profile_id)}
                disabled={!!live.end}
                onPress={() => mark(student.profile_id, student.name)}
              />
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

export function CheckedInList({ live }: { live: LiveSessionState }) {
  const [open, setOpen] = React.useState(false);
  const checked = live.lists?.checked_in ?? [];
  const shown = open ? checked : checked.slice(0, SHORT_LIST);
  return (
    <Card
      title="Checked in"
      titleNote={`(${checked.length})`}
      actions={<ShowAll count={checked.length} open={open} onToggle={() => setOpen((value) => !value)} />}
      padded={false}
      className="pb-2"
    >
      {!live.lists ? (
        <LoadingState />
      ) : checked.length === 0 ? (
        <Text tone="muted" className="px-5 py-4">
          No one yet. Check-ins show here as they arrive.
        </Text>
      ) : (
        <View className="mt-2">
          {shown.map((student, index) => (
            <View
              key={student.profile_id}
              className={cn('min-h-[56px] flex-row items-center justify-between gap-3 px-5 py-2', index > 0 && 'border-t border-border')}
            >
              <View className="flex-1 gap-0.5">
                <Text weight="semibold">{student.name}</Text>
                <Text variant="small" tone="muted" tabular>
                  {student.student_id}
                </Text>
              </View>
              <View className="items-end gap-0.5">
                <Text variant="small" weight="semibold">
                  {methodLabel(student.method)}
                </Text>
                <Text variant="small" tone="muted" tabular>
                  {formatTime(student.time)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}
