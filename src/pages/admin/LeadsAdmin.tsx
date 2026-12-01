import { useCallback, useEffect, useMemo, useState } from 'react';
import { Mail, Phone, Plus, Trash2, UserPlus, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Badge, Button, Field, Input, Select, Spinner, Textarea } from '@/components/ui/Form';
import { WhatsAppIcon } from '@/components/ui/icons';
import { useToast } from '@/hooks/useToast';
import { INQUIRY_TYPES, LEAD_STATUSES, labelOf, toneOf } from '@/lib/constants';
import { formatDate, formatMXN, onlyDigits } from '@/lib/format';
import { friendlyError, supabase } from '@/lib/supabase';
import type { Inquiry, InquiryType, Lead, LeadStatus } from '@/lib/types';
import { isEmail, phoneDigits } from '@/lib/validation';
import { waLink } from '@/lib/whatsapp';
import { AdminTitle } from './AdminLayout';

const firstName = (n: string) => n.split(' ')[0];

/** Mensajes automáticos personalizados según la etapa del prospecto. */
export function leadTemplates(l: Pick<Lead, 'full_name' | 'status'> & { properties?: Lead['properties'] }) {
  const n = firstName(l.full_name);
  const prop = l.properties ? ` sobre la propiedad ${l.properties.code} (${l.properties.title})` : '';
  return [
    { label: 'Primer contacto', text: `Hola ${n}, soy Paty Olivares de Paty Olivares Real Estate. Recibí tu solicitud${prop}. ¿En qué horario te puedo llamar para platicar?` },
    { label: 'Seguimiento', text: `Hola ${n}, ¿cómo estás? Te escribo para dar seguimiento${prop}. ¿Te gustaría agendar una visita esta semana?` },
    { label: 'Nuevas opciones', text: `Hola ${n}, tengo nuevas opciones que se ajustan a lo que buscas. ¿Te las comparto por aquí?` },
  ];
}

function LeadDrawer({ lead, onClose, onSaved, onDelete }: { lead: Lead; onClose: () => void; onSaved: (l: Lead) => void; onDelete: () => void }) {
  const { notify } = useToast();
  const [f, setF] = useState({ status: lead.status, notes: lead.notes ?? '', interest: lead.interest ?? '', preferred_zone: lead.preferred_zone ?? '', budget: lead.budget ? String(lead.budget) : '' });
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase
      .from('inquiries')
      .select('*, properties(code, title, slug)')
      .eq('lead_id', lead.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setInquiries((data ?? []) as Inquiry[]));
  }, [lead.id]);

  const save = async () => {
    setSaving(true);
    const values = { status: f.status, notes: f.notes.trim() || null, interest: f.interest.trim() || null, preferred_zone: f.preferred_zone.trim() || null, budget: f.budget ? Number(f.budget) : null };
    const { error } = await supabase.from('leads').update(values).eq('id', lead.id);
    setSaving(false);
    if (error) return notify(friendlyError(error), 'error');
    onSaved({ ...lead, ...values });
    notify('Prospecto actualizado.');
  };

  const markContacted = async () => {
    const values = { last_contact_at: new Date().toISOString(), status: lead.status === 'nuevo' ? ('contactado' as LeadStatus) : lead.status };
    const { error } = await supabase.from('leads').update(values).eq('id', lead.id);
    if (!error) {
      onSaved({ ...lead, ...values });
      setF((s) => ({ ...s, status: values.status }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy-950/40" onClick={onClose}>
      <aside className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-luxe" onClick={(e) => e.stopPropagation()} aria-label="Detalle del prospecto">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold">{lead.full_name}</h2>
            <p className="text-sm text-navy-400">Registrado {formatDate(lead.created_at, true)} · {labelOf(INQUIRY_TYPES, lead.source)}</p>
          </div>
          <button onClick={onClose} aria-label="Cerrar"><X className="h-6 w-6" /></button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {lead.phone && (
            <>
              <a href={`tel:${lead.phone}`} onClick={markContacted} className="flex items-center gap-2 rounded-full border border-navy-100 px-4 py-2 text-sm"><Phone className="h-4 w-4" /> {lead.phone}</a>
            </>
          )}
          {lead.email && <a href={`mailto:${lead.email}?subject=${encodeURIComponent('Paty Olivares Real Estate')}`} onClick={markContacted} className="flex items-center gap-2 rounded-full border border-navy-100 px-4 py-2 text-sm"><Mail className="h-4 w-4" /> {lead.email}</a>}
        </div>

        {lead.phone && (
          <div className="mb-6 rounded-2xl bg-ivory-200 p-4">
            <p className="mb-3 text-sm font-semibold">Responder por WhatsApp con mensaje personalizado</p>
            <div className="flex flex-wrap gap-2">
              {leadTemplates(lead).map((t) => (
                <a key={t.label} href={waLink(onlyDigits(lead.phone!).length === 10 ? `52${onlyDigits(lead.phone!)}` : lead.phone!, t.text)} target="_blank" rel="noopener noreferrer" onClick={markContacted} className="flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white" title={t.text}>
                  <WhatsAppIcon className="h-4 w-4" /> {t.label}
                </a>
              ))}
            </div>
            {lead.last_contact_at && <p className="mt-2 text-xs text-navy-400">Último contacto: {formatDate(lead.last_contact_at, true)}</p>}
          </div>
        )}

        <div className="space-y-4">
          <Field label="Etapa" htmlFor="ls">
            <Select id="ls" value={f.status} onChange={(e) => setF((s) => ({ ...s, status: e.target.value as LeadStatus }))}>
              {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </Select>
          </Field>
          <Field label="Interés" htmlFor="li"><Input id="li" value={f.interest} onChange={(e) => setF((s) => ({ ...s, interest: e.target.value }))} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Zona de interés" htmlFor="lz"><Input id="lz" value={f.preferred_zone} onChange={(e) => setF((s) => ({ ...s, preferred_zone: e.target.value }))} /></Field>
            <Field label="Presupuesto (MXN)" htmlFor="lb"><Input id="lb" inputMode="numeric" value={f.budget} onChange={(e) => setF((s) => ({ ...s, budget: e.target.value.replace(/\D/g, '') }))} /></Field>
          </div>
          <Field label="Notas de seguimiento" htmlFor="ln"><Textarea id="ln" rows={5} value={f.notes} onChange={(e) => setF((s) => ({ ...s, notes: e.target.value }))} /></Field>
          <div className="flex justify-between gap-3">
            <Button variant="outline" onClick={onDelete} className="text-red-600"><Trash2 className="h-4 w-4" /> Eliminar</Button>
            <Button variant="navy" loading={saving} onClick={save}>Guardar</Button>
          </div>
        </div>

        <h3 className="mb-3 mt-8 font-display text-2xl font-semibold">Solicitudes ({inquiries.length})</h3>
        <ul className="space-y-3">
          {inquiries.map((i) => (
            <li key={i.id} className="rounded-xl border border-navy-50 p-4 text-sm">
              <p className="font-semibold">{labelOf(INQUIRY_TYPES, i.type)} {i.properties && <span className="font-normal text-navy-400">· {i.properties.code}</span>}</p>
              {i.message && <p className="mt-1 whitespace-pre-line text-navy-600">{i.message}</p>}
              <p className="mt-1 text-xs text-navy-400">{formatDate(i.created_at, true)}</p>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

function NewLeadModal({ onClose, onCreated }: { onClose: () => void; onCreated: (l: Lead) => void }) {
  const { notify } = useToast();
  const [f, setF] = useState({ full_name: '', phone: '', email: '', source: 'contacto' as InquiryType, interest: '', notes: '' });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (f.full_name.trim().length < 2) return setErr('Escribe el nombre.');
    if (!f.phone && !f.email) return setErr('Agrega teléfono o correo.');
    if (f.email && !isEmail(f.email)) return setErr('Correo no válido.');
    if (f.phone && (phoneDigits(f.phone) < 10 || phoneDigits(f.phone) > 15)) return setErr('Teléfono de 10 a 15 dígitos.');
    setSaving(true);
    const { data, error } = await supabase
      .from('leads')
      .insert({ full_name: f.full_name.trim(), phone: f.phone.trim() || null, email: f.email.trim().toLowerCase() || null, source: f.source, interest: f.interest.trim() || null, notes: f.notes.trim() || null })
      .select('*, properties(code, title, slug)')
      .single();
    setSaving(false);
    if (error) return setErr(friendlyError(error));
    notify('Prospecto registrado.');
    onCreated(data as Lead);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4" onClick={onClose}>
      <form onSubmit={submit} className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-luxe" onClick={(e) => e.stopPropagation()} noValidate>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-3xl font-semibold">Registrar prospecto</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar"><X className="h-6 w-6" /></button>
        </div>
        <Field label="Nombre" required htmlFor="nn"><Input id="nn" value={f.full_name} onChange={(e) => setF((s) => ({ ...s, full_name: e.target.value }))} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Teléfono" htmlFor="np"><Input id="np" type="tel" value={f.phone} onChange={(e) => setF((s) => ({ ...s, phone: e.target.value }))} /></Field>
          <Field label="Correo" htmlFor="ne"><Input id="ne" type="email" value={f.email} onChange={(e) => setF((s) => ({ ...s, email: e.target.value }))} /></Field>
        </div>
        <Field label="Origen" htmlFor="ns">
          <Select id="ns" value={f.source} onChange={(e) => setF((s) => ({ ...s, source: e.target.value as InquiryType }))}>
            {INQUIRY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </Field>
        <Field label="Interés" htmlFor="ni"><Input id="ni" value={f.interest} onChange={(e) => setF((s) => ({ ...s, interest: e.target.value }))} /></Field>
        <Field label="Notas" htmlFor="nno"><Textarea id="nno" rows={3} value={f.notes} onChange={(e) => setF((s) => ({ ...s, notes: e.target.value }))} /></Field>
        {err && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="navy" loading={saving}>Registrar</Button>
        </div>
      </form>
    </div>
  );
}

export default function LeadsAdmin() {
  const { notify } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [selected, setSelected] = useState<Lead | null>(null);
  const [toDelete, setToDelete] = useState<Lead | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('leads').select('*, properties(code, title, slug)').order('created_at', { ascending: false });
    if (error) setError(friendlyError(error));
    else setLeads((data ?? []) as Lead[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return leads.filter((l) => (!status || l.status === status) && (!source || l.source === source) && (!t || [l.full_name, l.email ?? '', l.phone ?? '', l.interest ?? ''].some((v) => v.toLowerCase().includes(t))));
  }, [leads, q, status, source]);

  const exportCsv = () => {
    const rows = [['Nombre', 'Teléfono', 'Correo', 'Origen', 'Etapa', 'Interés', 'Zona', 'Presupuesto', 'Propiedad', 'Registrado']].concat(
      filtered.map((l) => [l.full_name, l.phone ?? '', l.email ?? '', labelOf(INQUIRY_TYPES, l.source), labelOf(LEAD_STATUSES, l.status), l.interest ?? '', l.preferred_zone ?? '', l.budget ? String(l.budget) : '', l.properties?.code ?? '', formatDate(l.created_at, true)]),
    );
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `prospectos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <AdminTitle
        title="Prospectos"
        subtitle="Cada formulario del sitio registra automáticamente al prospecto."
        actions={
          <>
            <Button variant="outline" onClick={exportCsv} disabled={!filtered.length}>Exportar CSV</Button>
            <Button onClick={() => setCreating(true)}><UserPlus className="h-4 w-4" /> Registrar prospecto</Button>
          </>
        }
      />
      <div className="mb-6 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
        <Input placeholder="Buscar por nombre, teléfono, correo o interés" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Etapa">
          <option value="">Todas las etapas</option>
          {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </Select>
        <Select value={source} onChange={(e) => setSource(e.target.value)} aria-label="Origen">
          <option value="">Todos los orígenes</option>
          {INQUIRY_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </Select>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center shadow-card">
          <p className="font-display text-2xl">{leads.length ? 'Sin resultados con esos filtros.' : 'Aún no hay prospectos registrados.'}</p>
          <Button className="mt-5" onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Registrar prospecto</Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-navy-950 text-left text-xs uppercase tracking-wider text-ivory/80">
                <tr><th className="px-4 py-3">Prospecto</th><th className="px-4 py-3">Contacto</th><th className="px-4 py-3">Interés</th><th className="px-4 py-3">Etapa</th><th className="px-4 py-3">Registro</th></tr>
              </thead>
              <tbody className="divide-y divide-navy-50">
                {filtered.map((l) => (
                  <tr key={l.id} onClick={() => setSelected(l)} className="cursor-pointer hover:bg-ivory-100">
                    <td className="px-4 py-3"><p className="font-semibold">{l.full_name}</p><p className="text-xs text-navy-400">{labelOf(INQUIRY_TYPES, l.source)}</p></td>
                    <td className="px-4 py-3 text-navy-600"><p>{l.phone ?? '—'}</p><p className="text-xs">{l.email}</p></td>
                    <td className="px-4 py-3 text-navy-600">
                      <p className="max-w-[260px] truncate">{l.properties ? `${l.properties.code} · ${l.properties.title}` : l.interest || '—'}</p>
                      {l.budget ? <p className="text-xs">{formatMXN(l.budget)}</p> : null}
                    </td>
                    <td className="px-4 py-3"><Badge className={toneOf(LEAD_STATUSES, l.status)}>{labelOf(LEAD_STATUSES, l.status)}</Badge></td>
                    <td className="whitespace-nowrap px-4 py-3 text-navy-500">{formatDate(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <LeadDrawer
          key={selected.id}
          lead={selected}
          onClose={() => setSelected(null)}
          onSaved={(l) => {
            setLeads((list) => list.map((x) => (x.id === l.id ? l : x)));
            setSelected(l);
          }}
          onDelete={() => setToDelete(selected)}
        />
      )}
      {creating && <NewLeadModal onClose={() => setCreating(false)} onCreated={(l) => { setLeads((x) => [l, ...x]); setCreating(false); }} />}
      <ConfirmDialog
        open={!!toDelete}
        title="¿Eliminar prospecto?"
        message={<>Se eliminará a <strong>{toDelete?.full_name}</strong>. Sus solicitudes se conservarán sin prospecto asociado.</>}
        confirmLabel="Eliminar"
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          const { error } = await supabase.from('leads').delete().eq('id', toDelete.id);
          if (error) return notify(friendlyError(error), 'error');
          setLeads((l) => l.filter((x) => x.id !== toDelete.id));
          setSelected(null);
          notify('Prospecto eliminado.');
        }}
      />
    </>
  );
}
