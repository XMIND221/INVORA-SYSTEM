import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInvoraEventView } from '@/hooks/useInvoraEventView';
import { parseEventCreateMetadata } from '@/lib/event-create-metadata';
import { buildVoraxBriefing } from '@/lib/vorax-iq/engine';
import { voraxFamilyForCategory } from '@/lib/vorax-iq/playbooks';
import {
  emptyVoraxMemory,
  loadVoraxLessons,
  loadVoraxMemory,
  newVoraxId,
  saveVoraxLesson,
  saveVoraxMemory,
} from '@/lib/vorax-iq/store';
import type { VoraxContact, VoraxLesson, VoraxMemory, VoraxTaskDecision } from '@/lib/vorax-iq/types';

export function useVoraxIq(eventId: string) {
  const view = useInvoraEventView(eventId || undefined);
  const { hub, event } = view;
  const [memory, setMemory] = useState<VoraxMemory>(emptyVoraxMemory);
  const [lessons, setLessons] = useState<VoraxLesson[]>([]);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const memoryRef = useRef(memory);
  memoryRef.current = memory;

  useEffect(() => {
    let alive = true;
    setReady(false);
    void Promise.all([loadVoraxMemory(eventId), loadVoraxLessons()]).then(([m, l]) => {
      if (!alive) return;
      setMemory(m);
      setLessons(l);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [eventId]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const update = useCallback(
    (mutate: (m: VoraxMemory) => VoraxMemory, logLabel?: string) => {
      const base = memoryRef.current;
      let next = mutate(base);
      if (logLabel) {
        next = { ...next, log: [{ at: new Date().toISOString(), label: logLabel }, ...next.log] };
      }
      memoryRef.current = next;
      setMemory(next);
      void saveVoraxMemory(eventId, next);
    },
    [eventId],
  );

  const record = hub.event as (typeof hub.event & { startsAt?: string | null; categorySlug?: string | null }) | undefined;

  const briefing = useMemo(() => {
    if (!record) return null;
    return buildVoraxBriefing({
      now,
      eventId,
      title: record.title,
      category: record.categorySlug ?? event?.category ?? null,
      startsAt: record.startsAt ?? event?.startsAt ?? null,
      status: record.status,
      hasLocation: Boolean(record.locationAddress?.trim() || record.location?.trim()),
      cover: parseEventCreateMetadata(record.description).photoSkipped
        ? 'skipped'
        : record.coverUrl?.trim()
          ? 'own'
          : 'missing',
      signals: {
        totalAccess: hub.inviter?.totalAccess ?? record.metrics.accessesMax ?? 0,
        registered: hub.inviter?.created ?? 0,
        sent: hub.inviter?.sent ?? 0,
        claimed: hub.inviter?.claimed ?? 0,
        scansToday: hub.scanner?.scansToday ?? 0,
        validated: hub.scanner?.validated ?? 0,
        denied: hub.scanner?.denied ?? 0,
        lastScanAt: hub.scanner?.lastScanAt ?? null,
        teamTotal: hub.team?.totalStaff ?? 0,
        teamPresent: hub.team?.present ?? 0,
        teamAbsent: hub.team?.absent ?? 0,
        activeScanners: hub.team?.activeScanners ?? 0,
      },
      loaded: {
        inviter: hub.inviter != null,
        scanner: hub.scanner != null,
        team: hub.team != null,
      },
      memory,
      lessons,
    });
  }, [record, event, eventId, hub.inviter, hub.scanner, hub.team, memory, lessons, now]);

  const decide = useCallback(
    (taskId: string, state: VoraxTaskDecision['state'], title: string) => {
      const verb = state === 'done' ? 'Fait' : state === 'accepted' ? 'Accepté' : 'Écarté';
      update(
        (m) => ({
          ...m,
          decisions: {
            ...m.decisions,
            [taskId]: { ...m.decisions[taskId], state, at: new Date().toISOString() },
          },
        }),
        `${verb} : ${title}`,
      );
    },
    [update],
  );

  const renameTask = useCallback(
    (taskId: string, title: string) => {
      update((m) => ({
        ...m,
        decisions: {
          ...m.decisions,
          [taskId]: {
            state: m.decisions[taskId]?.state ?? 'accepted',
            at: new Date().toISOString(),
            title: title.trim(),
          },
        },
      }));
    },
    [update],
  );

  const addCustomTask = useCallback(
    (title: string) => {
      const clean = title.trim();
      if (!clean) return;
      update(
        (m) => ({
          ...m,
          custom: [...m.custom, { id: newVoraxId('custom'), title: clean, createdAt: new Date().toISOString(), done: false }],
        }),
        `Ajouté : ${clean}`,
      );
    },
    [update],
  );

  const toggleCustomTask = useCallback(
    (id: string) => {
      const task = memoryRef.current.custom.find((c) => c.id === id);
      update(
        (m) => ({
          ...m,
          custom: m.custom.map((c) =>
            c.id === id ? { ...c, done: !c.done, doneAt: !c.done ? new Date().toISOString() : undefined } : c,
          ),
        }),
        task && !task.done ? `Fait : ${task.title}` : undefined,
      );
    },
    [update],
  );

  const removeCustomTask = useCallback(
    (id: string) => update((m) => ({ ...m, custom: m.custom.filter((c) => c.id !== id) })),
    [update],
  );

  const saveContact = useCallback(
    (contact: Omit<VoraxContact, 'id'> & { id?: string }) => {
      update(
        (m) => {
          const id = contact.id ?? newVoraxId('contact');
          const exists = m.contacts.some((c) => c.id === id);
          const row = { ...contact, id, name: contact.name.trim(), phone: contact.phone.trim() };
          return {
            ...m,
            contacts: exists ? m.contacts.map((c) => (c.id === id ? row : c)) : [...m.contacts, row],
          };
        },
        contact.id ? undefined : `Contact ajouté : ${contact.name.trim() || contact.role}`,
      );
    },
    [update],
  );

  const removeContact = useCallback(
    (id: string) => update((m) => ({ ...m, contacts: m.contacts.filter((c) => c.id !== id) })),
    [update],
  );

  const setNotes = useCallback((notes: string) => update((m) => ({ ...m, notes })), [update]);

  const setReminder = useCallback(
    (reminderId: string, value: VoraxMemory['reminders'][string] | null) => {
      update(
        (m) => {
          const reminders = { ...m.reminders };
          if (value) reminders[reminderId] = value;
          else delete reminders[reminderId];
          return { ...m, reminders };
        },
        value ? `Rappel programmé : ${value.label}` : undefined,
      );
    },
    [update],
  );

  const saveLesson = useCallback(
    async (text: string) => {
      update((m) => ({ ...m, lesson: text }));
      if (!record) return;
      const next = await saveVoraxLesson({
        eventId,
        eventTitle: record.title,
        family: voraxFamilyForCategory(record.categorySlug ?? event?.category ?? null),
        text,
        at: new Date().toISOString(),
      });
      setLessons(next);
    },
    [update, record, event, eventId],
  );

  return {
    view,
    hub,
    event,
    record,
    ready,
    memory,
    briefing,
    activity: hub.activity,
    refetch: hub.refetch,
    decide,
    renameTask,
    addCustomTask,
    toggleCustomTask,
    removeCustomTask,
    saveContact,
    removeContact,
    setNotes,
    setReminder,
    saveLesson,
  };
}
