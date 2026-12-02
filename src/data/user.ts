/**
 * 当前用户的唯一数据源。
 * 首页顶栏、账户页都从这里取，别在页面里另写一份。
 * 接真登录后把这里换成接口返回即可。
 */
export type CurrentUser = {
  id: string;
  avatar: string;
  email: string;
  joined: string;
  bio: string;
  stats: { label: string; value: string }[];
  /** 联调用密码，正式环境必须删掉 */
  password?: string;
};

export const currentUser: CurrentUser = {
  id: 'inuyatadahiro',
  avatar: '/img/guest-avatar.png',
  email: 'inuyatadahiro@outlook.jp',
  joined: '2026 年 3 月',
  bio: '写长篇的人，顺便画一点画。雨天读《犬笠之下》，晴天修网页。',
  stats: [
    { label: '藏书', value: '12' },
    { label: '已读', value: '7' },
    { label: '书签', value: '23' },
  ],
  password: '123',
};
