import { Check, ChevronDown } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { cn, FOCUS_RING } from '@/lib/utils';
import { Button } from './button';
import { Dialog } from './dialog';
import { controlBoxClass, describedBy, FieldFrame } from './field';
import { Icon } from './icon';
import { radioKeys } from './keys';
import { SearchField } from './search-field';
import { Text } from './text';

export type SelectOption<T extends string | number> = {
  label: string;
  value: T;
  description?: string;
  disabled?: boolean;
};

export type SelectProps<T extends string | number> = {
  label: string;
  hideLabel?: boolean;
  value: T | null | undefined;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  hint?: string | null;
  error?: string | null;
  required?: boolean;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
};

export function Select<T extends string | number>({
  label,
  hideLabel,
  value,
  options,
  onChange,
  placeholder = 'Choose…',
  hint,
  error,
  required,
  disabled,
  searchable,
  searchPlaceholder = 'Search…',
  className,
}: SelectProps<T>) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const messageId = React.useId();
  const selected = options.find((option) => option.value === value);
  const optionRefs = React.useRef<(View | null)[]>([]);
  const needle = searchable ? query.trim().toLowerCase() : '';
  const visible = needle
    ? options.filter(
        (option) =>
          option.label.toLowerCase().includes(needle) ||
          (option.description && option.description.toLowerCase().includes(needle))
      )
    : options;
  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const choose = (option: SelectOption<T>) => {
    onChange(option.value);
    close();
  };

  return (
    <FieldFrame
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      required={required}
      onLabelPress={() => !disabled && setOpen(true)}
      messageId={messageId}
      className={cn('gap-1.5', className)}
    >
      <Pressable
        role="button"
        accessibilityLabel={`${label}: ${selected ? selected.label : 'not chosen'}`}
        accessibilityHint={error ?? hint ?? 'Opens the list of choices'}
        {...describedBy(messageId, !!(error || hint))}
        accessibilityState={{ disabled: !!disabled, expanded: open }}
        aria-haspopup="dialog"
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={cn(controlBoxClass({ error: !!error, disabled }), 'justify-between gap-2 py-2 active:bg-bg web:hover:bg-bg', FOCUS_RING)}
      >
        <Text tone={selected ? 'default' : 'muted'} numberOfLines={1} className="flex-1">
          {selected ? selected.label : placeholder}
        </Text>
        <Icon as={ChevronDown} size={18} color="muted" />
      </Pressable>

      <Dialog
        open={open}
        onClose={close}
        title={label}
        size={searchable ? 'md' : 'sm'}
        actions={<Button label="Cancel" onPress={close} />}
      >
        {searchable ? (
          <View className="pb-3">
            <SearchField label={`Search ${label}`} placeholder={searchPlaceholder} value={query} onChangeText={setQuery} />
          </View>
        ) : null}
        <View role="radiogroup" accessibilityLabel={label} className="-mx-2">
          {visible.length === 0 ? (
            <Text tone="muted" className="px-3 py-4">
              No matches found.
            </Text>
          ) : (
            visible.map((option, index) => {
              const isSelected = option.value === value;
              const off = !!option.disabled;
              return (
                <Pressable
                  key={String(option.value)}
                  ref={(node) => {
                    optionRefs.current[index] = node;
                  }}
                  role="radio"
                  accessibilityState={{ selected: isSelected, checked: isSelected, disabled: off }}
                  aria-checked={isSelected}
                  aria-disabled={off}
                  accessibilityLabel={option.description ? `${option.label}, ${option.description}` : option.label}
                  onPress={() => !off && choose(option)}
                  {...radioKeys({
                    index,
                    count: visible.length,
                    onPick: () => !off && choose(option),
                    onMove: (next) => optionRefs.current[next]?.focus(),
                  })}
                  className={cn(
                    'min-h-[48px] flex-row items-center gap-3 rounded-control px-3 py-2',
                    isSelected ? 'bg-primary-soft' : off ? '' : 'active:bg-bg web:hover:bg-bg',
                    FOCUS_RING
                  )}
                >
                  <View className="flex-1 gap-0.5">
                    <Text weight={isSelected ? 'semibold' : 'regular'} tone={isSelected ? 'primary' : off ? 'muted' : 'default'}>
                      {option.label}
                    </Text>
                    {option.description ? (
                      <Text variant="small" tone="muted">
                        {option.description}
                      </Text>
                    ) : null}
                  </View>
                  {isSelected ? <Icon as={Check} size={18} color="primary" /> : null}
                </Pressable>
              );
            })
          )}
        </View>
      </Dialog>
    </FieldFrame>
  );
}
