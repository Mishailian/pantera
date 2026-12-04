export interface NavigationItem {
  label: string;
  href: string;
  permission?: string;
  ready: boolean;
}

export const NAVIGATION: NavigationItem[] = [
  {
    label: "Профиль",
    href: "/profile",
    ready: true,
  },
  {
    label: "Мои заявки",
    href: "/profile-history",
    ready: false,
  },
  {
    label: "Подписанные заявки",
    href: "/store/page/1",
    permission: "requests.read",
    ready: true,
  },
  {
    label: "Без подписи",
    href: "/undeclared/page/1",
    permission: "requests.read",
    ready: false,
  },
  {
    label: "Архив",
    href: "/archived/page/1",
    permission: "requests.read",
    ready: false,
  },
  {
    label: "Создать заявку",
    href: "/addPost",
    permission: "requests.create",
    ready: false,
  },
  {
    label: "Пользователи",
    href: "/users",
    permission: "users.read",
    ready: false,
  },
  {
    label: "Управление тегами",
    href: "/tagList",
    permission: "tags.manage",
    ready: false,
  },
  {
    label: "Согласования",
    href: "/role-requests",
    ready: true,
  },
];
