import { useEffect, useState } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { useToast } from '@/hooks/useToast';
import { friendlyError, supabase } from '@/lib/supabase';
import type { SiteSettings } from '@/lib/types';

export type SettingsKey = Exclude<keyof SiteSettings, 'id' | 'updated_at'>;

/** Estado de formulario para un subconjunto de site_settings. */
export function useSettingsForm<K extends SettingsKey>(keys: K[]) {
  const { settings, reload, loading } = useSettings();
  const { notify } = useToast();
  const [values, setValues] = useState<Record<K, string>>({} as Record<K, string>);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setValues(Object.fromEntries(keys.map((k) => [k, (settings[k] as string | null) ?? ''])) as Record<K, string>);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  const set = (k: K, v: string) => setValues((s) => ({ ...s, [k]: v }));

  const save = async (validate?: (v: Record<K, string>) => string | null) => {
    const err = validate?.(values);
    if (err) {
      notify(err, 'error');
      return false;
    }
    setSaving(true);
    const payload = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, (v as string).trim() || null]));
    const { error } = await supabase.from('site_settings').update(payload).eq('id', 1);
    setSaving(false);
    if (error) {
      notify(friendlyError(error), 'error');
      return false;
    }
    await reload();
    notify('Configuración guardada.');
    return true;
  };

  return { values, set, save, saving, loading: loading || !settings };
}
