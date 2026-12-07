import { DATE_LOCALE, pick, t } from '../i18n';
import { SEED_NOW } from '../runs/seed';

export type ChatChannel = 'whatsapp' | 'sms';

export type ChatMessage = {
  id: string;
  from: 'driver' | 'dispatcher';
  author: string;
  /** Время в ISO: по нему лента рейса сортирует сообщения и записи журнала. */
  at: string;
  text: string;
  /** Рейс, во время которого отправлено сообщение. */
  runId?: string;
};

export type Chat = {
  driver: string;
  channel: ChatChannel;
  unread: number;
  messages: ChatMessage[];
};

const timeFormat = new Intl.DateTimeFormat(DATE_LOCALE, { hour: '2-digit', minute: '2-digit' });

/** Время сообщения: всё, что новее SEED_NOW, — «Щойно». */
export function messageTime(at: string) {
  return at > SEED_NOW ? t.common.justNow : timeFormat.format(new Date(at));
}

export const seedChats: Chat[] = [
  {
    driver: 'Marcus Hill',
    channel: 'whatsapp',
    unread: 1,
    messages: [
      { id: 'm1', from: 'driver', author: 'Marcus Hill', at: '2026-10-28T11:50', runId: '214', text: pick('Arrived at South Park Warehouse, waiting in line to unload.', 'Приїхав на South Park Warehouse, стою в черзі на розвантаження.') },
      { id: 'm2', from: 'driver', author: 'Marcus Hill', at: '2026-10-28T13:55', runId: '214', text: pick('Still waiting, been at the dock for 2 hours now. Logging detention?', 'Досі чекаю, вже 2 години на складі. Фіксуємо простій?') },
      { id: 'm3', from: 'dispatcher', author: 'Alex Mercer', at: '2026-10-28T14:00', runId: '214', text: pick('Yes, logging detention now. Send a BOL photo once unloaded.', 'Так, фіксую простій. Після розвантаження надішли фото ТТН.') },
      { id: 'm4', from: 'driver', author: 'Marcus Hill', at: '2026-10-28T14:20', runId: '214', text: pick('Unloaded and sent BOL photo. Standing by for a backhaul.', 'Розвантажився, фото ТТН надіслав. Чекаю на зворотний вантаж.') },
    ],
  },
  {
    driver: 'Elena Rostova',
    channel: 'sms',
    unread: 1,
    messages: [
      { id: 'e1', from: 'dispatcher', author: 'Alex Mercer', at: '2026-10-28T09:05', runId: '305', text: pick('How did loading go in Bowling Green?', 'Як завантаження в Bowling Green?') },
      { id: 'e2', from: 'driver', author: 'Elena Rostova', at: '2026-10-28T14:45', runId: '305', text: pick('Passed Louisville, right on schedule. Will reach delivery by 3:30 PM.', 'Проїхала Louisville, все за графіком. На доставці буду до 15:30.') },
    ],
  },
  {
    driver: 'Dana Brooks',
    channel: 'whatsapp',
    unread: 0,
    messages: [
      { id: 'd1', from: 'dispatcher', author: 'Alex Mercer', at: '2026-10-28T10:15', runId: '118', text: pick('Tomorrow is Fort Wayne → Columbus, pickup at 7:30 AM.', 'Завтра Fort Wayne → Columbus, завантаження о 7:30.') },
      { id: 'd2', from: 'driver', author: 'Dana Brooks', at: '2026-10-28T10:22', runId: '118', text: pick('Copy that, I will be at Northside Foundry at 7:30 AM.', 'Прийняла, о 7:30 буду на Northside Foundry.') },
    ],
  },
  {
    driver: 'Priya Nair',
    channel: 'sms',
    unread: 1,
    messages: [
      { id: 'p1', from: 'driver', author: 'Priya Nair', at: '2026-10-28T12:30', text: pick('I am available and can take a run starting tomorrow morning.', 'Я вільна, можу взяти рейс з завтрашнього ранку.') },
    ],
  },
];
