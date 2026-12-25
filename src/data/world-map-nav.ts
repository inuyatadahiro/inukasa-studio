/** 世界地图是一级导航；通过作者验收并部署 /map/ 后，才打开 published。实验页不挂正式导航。 */
export const worldMapNav = {
  key: 'map',
  label: '地图',
  title: '世界地图',
  href: '/map/',
  published: false as boolean,
  icon: '<path d="M3 5.5 9 3l6 2.5L21 3v15.5L15 21l-6-2.5L3 21z"/><path d="M9 3v15.5M15 5.5V21"/>',
};
