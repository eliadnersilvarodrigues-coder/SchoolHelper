import { Task } from '../types';

const getScheduledNotifications = (): Record<string, number> => {
  try {
    const item = window.localStorage.getItem('schoolhelper-notifications');
    return item ? JSON.parse(item) : {};
  } catch (error) {
    console.warn('Could not parse scheduled notifications:', error);
    return {};
  }
};

const setScheduledNotifications = (notifications: Record<string, number>) => {
  try {
    window.localStorage.setItem('schoolhelper-notifications', JSON.stringify(notifications));
  } catch (error) {
    console.warn('Could not save scheduled notifications:', error);
  }
};

export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (!('Notification' in window)) {
    console.error('This browser does not support desktop notification');
    return 'denied';
  }
  return Notification.requestPermission();
};

export const scheduleNotification = (task: Task) => {
  if (Notification.permission !== 'granted') return;

  // Set notification for 9 AM on the due date
  const dueDate = new Date(`${task.dueDate}T09:00:00`);
  const now = new Date();
  
  // Do not schedule notifications for tasks due in the past
  if (dueDate <= now) return;

  const delay = dueDate.getTime() - now.getTime();

  const timeoutId = window.setTimeout(() => {
    new Notification('Lembrete do SchoolHelper', {
      body: `Sua tarefa "${task.text}" vence hoje!`,
      // A generic icon URL; ideally, this would be a local asset.
      icon: 'https://cdn-icons-png.flaticon.com/512/1688/1688376.png',
    });
    // Clean up the notification from storage after it has been sent
    const scheduled = getScheduledNotifications();
    delete scheduled[task.id];
    setScheduledNotifications(scheduled);
  }, delay);

  const scheduled = getScheduledNotifications();
  scheduled[task.id] = timeoutId;
  setScheduledNotifications(scheduled);
};

export const cancelNotification = (taskId: string) => {
  const scheduled = getScheduledNotifications();
  const timeoutId = scheduled[taskId];
  
  if (timeoutId) {
    window.clearTimeout(timeoutId);
    delete scheduled[taskId];
    setScheduledNotifications(scheduled);
  }
};