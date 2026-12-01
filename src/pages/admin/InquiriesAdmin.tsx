import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, CheckCircle2, ExternalLink, Inbox, Mail, Phone, Trash2, Undo2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Badge, Button, Select, Spinner } from '@/components/ui/Form';
import { WhatsAppIcon } from '@/components/ui/icons';
import { useToast } from '@/hooks/useToast';
import { INQUIRY_STATUSES, INQUIRY_TYPES, labelOf, toneOf } from '@/lib/constants';
import { formatDate, formatMXN, onlyDigits } from '@/lib/format';
import { friendlyError, supabase } from '@/lib/supabase';
import type { Inquiry, InquiryStatus } from '@/lib/types';
import { waLink } from '@/lib/whatsapp';
import { AdminTitle } from './AdminLayout';

const PAYLOAD_LABELS: Record<string, string> = {
  category: 'Tipo de inmueble', operation: 'Operación', zone: 'Zona', expected_price: 'Precio esperado', land_area: 'Terreno (m²)',
  built_area: 'Construcción (m²)', bedrooms: 'Recámaras', bathrooms: 'Baños', budget: 'Presupuesto', interest: 'Interés',
  property_code: 'Código', property_title: 'Propiedad', page: 'Página de origen',
};

function PayloadView({ payload }: { payload: Record<string, unknown> }) {
  const entries = Object.entries(payload).filter(([, v]) => v !== '' && v != null);
  if (!entries.length) return null;
  return (
    <dl className="grid gap-x-6 gap-y-2 rounded-xl bg-ivory-200 p-4 text-sm sm:grid-cols-2">
      {entries.map(([k, v]) => (
        <div key={k}>
          <dt className="text-xs uppercase tracking-wider text-navy-400">{PAYLOAD_LABELS[k] ?? k}</dt>
          <dd className="font-medium text-navy-800">{(k === 'expected_price' || k === 'budget') && !Number.isNaN(Number(v)) ? formatMXN(Number(v)) : String(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function InquiriesAdmin() {
  const { notify } = useToast();
  const [items, setItems] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<InquiryStatus | ''>('pendiente');
  const [type, setType] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Inquiry | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('inquiries')
      .select('*, leads(id, full_name, email, phone), properties(code, title, slug)')
      .order('created_at', { ascending: false })
      .limit(500);
    if (error) setError(friendlyError(error));
    else setItems((data ?? []) as Inquiry[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => items.filter((i) => (!status || i.status === status) && (!type || i.type === type)), [items, status, type]);
  const selected = items.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

  const setInquiryStatus = async (i: Inquiry, s: InquiryStatus) => {
    const { error } = await supabase.from('inquiries').update({ status: s }).eq('id', i.id);
    if (error) return notify(friendlyError(error), 'error');
    setItems((list) => list.map((x) => (x.id === i.id ? { ...x, status: s } : x)));
    notify(s === 'atendida' ? 'Marcada como atendida.' : s === 'archivada' ? 'Solicitud archivada.' : 'Solicitud reabierta.');
  };

  const counts = (s: InquiryStatus) => items.filter((i) => i.status === s).length;

  return (
    <>
      <AdminTitle title="Bandeja de solicitudes" subtitle="Mensajes, asesorías, solicitudes de información y propietarios." />
      <div className="mb-6 flex flex-wrap gap-3">
        {[{ value: '' as const, label: 'Todas' }, ...INQUIRY_STATUSES].map((s) => (
          <button key={s.value} onClick={() => setStatus(s.value)} className={`rounded-full px-4 py-2 text-sm font-semibold ${status === s.value ? 'bg-navy-900 text-ivory' : 'bg-white text-navy-600 shadow-card'}`}>
            {s.label} {s.value && <span className="opacity-60">({counts(s.value)})</span>}
          </button>
        ))}
        <Select value={type} onChange={(e) => setType(e.target.value)} className="ml-auto w-64 py-2" aria-label="Tipo de solicitud">
          <option value="">Todos los tipos</option>
          {INQUIRY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </Select>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-16 text-center shadow-card">
          <Inbox className="h-10 w-10 text-gold-500" />
          <p className="font-display text-2xl">No hay solicitudes en esta vista.</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <ul className="max-h-[70vh] space-y-2 overflow-y-auto pr-1">
            {filtered.map((i) => (
              <li key={i.id}>
                <button onClick={() => setSelectedId(i.id)} className={`w-full rounded-xl p-4 text-left transition ${selected?.id === i.id ? 'bg-navy-900 text-ivory' : 'bg-white shadow-card hover:bg-ivory-100'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold">{i.leads?.full_name ?? 'Prospecto eliminado'}</span>
                    <span className={`shrink-0 text-xs ${selected?.id === i.id ? 'text-ivory/60' : 'text-navy-400'}`}>{formatDate(i.created_at)}</span>
                  </div>
                  <p className={`mt-1 text-xs ${selected?.id === i.id ? 'text-gold-300' : 'text-gold-700'}`}>{labelOf(INQUIRY_TYPES, i.type)}{i.properties ? ` · ${i.properties.code}` : ''}</p>
                  {i.message && <p className={`mt-1 line-clamp-2 text-sm ${selected?.id === i.id ? 'text-ivory/75' : 'text-navy-500'}`}>{i.message}</p>}
                </button>
              </li>
            ))}
          </ul>

          {selected && (
            <article className="rounded-2xl bg-white p-6 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Badge className={toneOf(INQUIRY_STATUSES, selected.status)}>{labelOf(INQUIRY_STATUSES, selected.status)}</Badge>
                  <h2 className="mt-2 font-display text-3xl font-semibold">{labelOf(INQUIRY_TYPES, selected.type)}</h2>
                  <p className="text-sm text-navy-400">{formatDate(selected.created_at, true)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selected.status !== 'atendida' && <Button variant="navy" onClick={() => setInquiryStatus(selected, 'atendida')}><CheckCircle2 className="h-4 w-4" /> Marcar atendida</Button>}
                  {selected.status !== 'archivada' && <Button variant="outline" onClick={() => setInquiryStatus(selected, 'archivada')}><Archive className="h-4 w-4" /> Archivar</Button>}
                  {selected.status !== 'pendiente' && <Button variant="outline" onClick={() => setInquiryStatus(selected, 'pendiente')}><Undo2 className="h-4 w-4" /> Reabrir</Button>}
                  <Button variant="outline" onClick={() => setToDelete(selected)} className="text-red-600" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>

              {selected.leads && (
                <div className="mt-6 rounded-xl border border-navy-50 p-4">
                  <p className="font-semibold">{selected.leads.full_name}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    {selected.leads.phone && (
                      <>
                        <a href={`tel:${selected.leads.phone}`} className="flex items-center gap-2 rounded-full border border-navy-100 px-3 py-1.5"><Phone className="h-4 w-4" />{selected.leads.phone}</a>
                        <a
                          href={waLink(onlyDigits(selected.leads.phone).length === 10 ? `52${onlyDigits(selected.leads.phone)}` : selected.leads.phone, `Hola ${selected.leads.full_name.split(' ')[0]}, soy Paty Olivares. Recibí tu ${selected.properties ? `solicitud sobre la propiedad ${selected.properties.code}` : 'mensaje en mi sitio web'}. ¿Cuándo te puedo llamar?`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 rounded-full bg-[#25D366] px-3 py-1.5 font-semibold text-white"
                        >
                          <WhatsAppIcon className="h-4 w-4" /> Responder
                        </a>
                      </>
                    )}
                    {selected.leads.email && <a href={`mailto:${selected.leads.email}`} className="flex items-center gap-2 rounded-full border border-navy-100 px-3 py-1.5"><Mail className="h-4 w-4" />{selected.leads.email}</a>}
                    <Link to="/admin/prospectos" className="flex items-center gap-1 px-2 py-1.5 text-gold-700">Ver prospectos</Link>
                  </div>
                </div>
              )}

              {selected.properties && (
                <a href={`/propiedad/${selected.properties.slug}`} target="_blank" rel="noreferrer" className="mt-4 flex items-center gap-2 text-sm font-semibold text-gold-700">
                  <ExternalLink className="h-4 w-4" /> {selected.properties.code} — {selected.properties.title}
                </a>
              )}

              {selected.message && <p className="mt-6 whitespace-pre-line leading-relaxed text-navy-700">{selected.message}</p>}
              <div className="mt-6"><PayloadView payload={selected.payload} /></div>
            </article>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="¿Eliminar solicitud?"
        message="La solicitud se eliminará de forma permanente. El prospecto se conservará."
        confirmLabel="Eliminar"
        onClose={() => setToDelete(null)}
        onConfirm={async () => {
          if (!toDelete) return;
          const { error } = await supabase.from('inquiries').delete().eq('id', toDelete.id);
          if (error) return notify(friendlyError(error), 'error');
          setItems((l) => l.filter((x) => x.id !== toDelete.id));
          setSelectedId(null);
          notify('Solicitud eliminada.');
        }}
      />
    </>
  );
}
