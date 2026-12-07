/**
 * 当前用户的唯一数据源（构建期占位）。
 *
 * 这里只放中性空值：真实身份由登录态决定，账户页加载后
 * 通过 GET /api/me 拉取并覆盖显示（显示名默认为「用户+UID」，
 * 签名等自定义字段未填一律为空）。
 * 不要再往这里写任何具体个人的信息。
 */
export type CurrentUser = {
  id: string;
  avatar: string;
  email: string;
  joined: string;
  bio: string;
  stats: { label: string; value: string }[];
};

export const currentUser: CurrentUser = {
  id: '用户',
  avatar: '/img/guest-avatar.png',
  email: '',
  joined: '',
  bio: '',
  stats: [
    { label: '藏书', value: '0' },
    { label: '已读', value: '0' },
    { label: '书签', value: '0' },
  ],
};
