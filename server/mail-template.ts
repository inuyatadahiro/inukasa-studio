// 验证码邮件 HTML —— 与站点预览页 src/pages/mail.astro 同一份设计。
// 改设计时两边同步：预览页改完，把 HTML 搬到这里（code 与 logo 地址已参数化）。
export function codeMailHtml(code: string): string {
  const logoUrl = 'https://inukasastudio.com/img/logo-studio-wide.png';
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>邮箱验证码 — 犬笠工作室</title>
  </head>
  <body style="margin:0;padding:0;background:#eeeadf;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eeeadf;padding:32px 12px;">
      <tr>
        <td align="center">
          <table
            role="presentation"
            width="600"
            cellpadding="0"
            cellspacing="0"
            border="0"
            style="width:600px;max-width:600px;background:#faf7ef;border:1px solid #e2dccb;border-radius:14px;overflow:hidden;font-family:'Songti SC','SimSun',Georgia,serif;"
          >
            <tr>
              <td align="center" style="padding:36px 40px 0;">
                <img src="${logoUrl}" width="150" alt="犬笠工作室" style="display:block;width:150px;height:auto;opacity:0.95;" />
                <div style="margin-top:14px;font-size:11px;letter-spacing:0.34em;color:#8b8371;font-family:Arial,sans-serif;">
                  犬笠工作室 · INUKASA STUDIO
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding:26px 40px 0;">
                <div style="height:1px;background:#e2dccb;font-size:0;line-height:0;">&nbsp;</div>
              </td>
            </tr>

            <tr>
              <td align="center" style="padding:34px 40px 0;">
                <div style="font-size:12px;letter-spacing:0.3em;color:#8b8371;font-family:Arial,sans-serif;">
                  您的邮箱验证码
                </div>

                <!-- 验证码：玻璃遮罩托底（与站点 mail.html 同一张图） -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:16px;">
                  <tr>
                    <td
                      align="center"
                      bgcolor="#efece5"
                      style="background-color:#efece5;background-image:url('https://inukasastudio.com/img/mail-glass-plate.png');background-size:cover;background-position:center;background-repeat:no-repeat;padding:34px 10px;border-radius:12px;border:1px solid #ffffff;box-shadow:inset 0 1px 0 #ffffff,inset 0 -1px 0 rgba(28,27,21,0.05);"
                    >
                      <span
                        style="font-family:-apple-system,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',Helvetica,Arial,sans-serif;font-size:34px;font-weight:600;letter-spacing:0.42em;color:#1f1e1c;line-height:1;padding-left:0.42em;user-select:all;-webkit-user-select:all;"
                      >${code}</span>
                    </td>
                  </tr>
                </table>

                <div style="margin-top:14px;font-size:12.5px;letter-spacing:0.08em;color:#6d6858;">
                  请在 <span style="color:#a8392a;">10 分钟</span> 内验证
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding:38px 44px 0;">
                <p style="margin:0 0 14px;font-size:14px;line-height:2;color:#3d3a30;">
                  您好：
                </p>
                <p style="margin:0 0 14px;font-size:14px;line-height:2;color:#3d3a30;">
                  您正在使用此邮箱注册犬笠工作室账户。
                </p>
                <p style="margin:0 0 14px;font-size:14px;line-height:2;color:#3d3a30;">
                  请妥善保管验证码，切勿向他人透露。犬笠工作室工作人员不会向您索取验证码。
                </p>
                <p style="margin:0;font-size:14px;line-height:2;color:#3d3a30;">
                  如果您没有发起此次注册，请忽略本邮件，无需进行任何操作。
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:30px 44px 0;">
                <p style="margin:0;font-size:14px;line-height:2;color:#3d3a30;">
                  感谢您的支持。
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:34px 44px 0;">
                <div style="height:1px;background:#e2dccb;font-size:0;line-height:0;">&nbsp;</div>
              </td>
            </tr>

            <tr>
              <td align="center" style="padding:26px 44px 0;">
                <div style="font-size:12px;line-height:1.9;color:#8b8371;">
                  商务合作与反馈请联系邮箱
                  <a
                    href="mailto:info@inukasastudio.com"
                    style="color:#a8392a;text-decoration:none;border-bottom:1px solid rgba(168,57,42,0.35);"
                  >
                    info@inukasastudio.com
                  </a>
                </div>

                <div style="margin-top:22px;font-size:11px;letter-spacing:0.24em;color:#9c9585;font-family:Arial,sans-serif;">
                  犬笠工作室 · INUKASA STUDIO
                </div>

                <div style="margin-top:10px;font-size:11.5px;letter-spacing:0.14em;color:#9c9585;">
                  Miles to go · hand in hand
                </div>
              </td>
            </tr>

            <tr>
              <td style="padding:22px 44px 34px;">
                <div style="height:1px;background:#eee8d9;font-size:0;line-height:0;margin-bottom:16px;">&nbsp;</div>
                <p style="margin:0;font-size:11px;line-height:1.9;color:#a8a192;text-align:center;">
                  如果本邮件被误判为垃圾邮件，请将其标记为「非垃圾邮件」，以便正常接收后续通知。
                </p>
                <p style="margin:10px 0 0;font-size:10.5px;line-height:1.8;color:#b3ab9c;text-align:center;">
                  此邮件由系统自动发送，请勿直接回复。
                </p>
              </td>
            </tr>
          </table>

          <div style="margin-top:22px;text-align:center;font-size:11px;letter-spacing:0.3em;color:#a8a192;">
            山水间 · 与您执手
          </div>
          <div style="height:14px;font-size:0;line-height:0;">&nbsp;</div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

// 风控停用邮件 —— INUKASA 字标 A，左对齐方角按钮（2026-12-27 inuya 定版）
export function riskMailHtml(opts:{date:string;userId:string;reason:string}):string{
 const {date,userId,reason}=opts;
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>账号安全通知 — 犬笠工作室</title></head>
<body style="margin:0;padding:0;background:#eeeadf;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eeeadf;padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#faf7ef;border:1px solid #e2dccb;border-radius:14px;overflow:hidden;font-family:'Songti SC','SimSun',Georgia,serif;">
<tr><td style="padding:32px 44px 0;"><img src="https://inukasastudio.com/img/inukasa-wordmark-a.svg" width="140" alt="INUKASA" style="display:block;width:140px;height:auto;"><div style="margin-top:8px;font-size:10px;letter-spacing:.34em;color:#8b8371;font-family:Arial,sans-serif;">犬笠工作室 · SECURITY TEAM</div></td></tr>
<tr><td style="padding:24px 44px 0;"><div style="height:1px;background:#e2dccb;">&nbsp;</div></td></tr>
<tr><td style="padding:28px 44px 0;"><div style="font-size:18px;font-weight:600;color:#1f1e1c;">账号安全通知</div></td></tr>
<tr><td style="padding:20px 44px 0;">
<p style="margin:0 0 14px;font-size:14px;line-height:1.9;color:#3d3a30;">您好：</p>
<p style="margin:0 0 10px;font-size:14px;line-height:1.9;color:#3d3a30;">在 ${date}的自动安全检测中（用户 ID：${userId}），系统发现您的账号存在可疑活动：</p>
<p style="margin:0 0 14px 16px;font-size:14px;line-height:1.9;color:#3d3a30;">· ${reason}。</p>
<p style="margin:0 0 14px;font-size:14px;line-height:1.9;color:#3d3a30;">该行为违反《用户协议》及相关条款，您的账号已被停用，这意味着您将无法继续访问本站服务。</p>
<p style="margin:0;font-size:14px;line-height:1.9;color:#3d3a30;">若您认为本次处理有误，请点击下方按钮提交申诉。</p></td></tr>
<tr><td style="padding:20px 44px 0;"><a href="https://inukasastudio.com" style="display:inline-block;width:168px;text-align:center;padding:11px 0;box-sizing:border-box;background:#1f1e1c;color:#faf7ef;text-decoration:none;border-radius:4px;font-size:14px;">提交申诉</a></td></tr>
<tr><td style="padding:30px 44px 0;"><div style="font-size:14px;color:#3d3a30;">您可以做什么？</div>
<div style="margin-top:12px;"><a href="https://inukasastudio.com" style="display:inline-block;width:168px;text-align:center;padding:9px 0;box-sizing:border-box;border:1px solid #b9b09a;border-radius:4px;color:#3d3a30;text-decoration:none;font-size:13px;">下载您的资料</a></div><div style="margin-top:10px;"><a href="https://inukasastudio.com" style="display:inline-block;width:168px;text-align:center;padding:9px 0;box-sizing:border-box;border:1px solid #b9b09a;border-radius:4px;color:#a8392a;text-decoration:none;font-size:13px;">删除账户数据</a></div></td></tr>
<tr><td style="padding:30px 44px 0;"><p style="margin:0;font-size:14px;line-height:1.9;color:#3d3a30;">谨致问候<br>INUKASA · 安全团队</p></td></tr>
<tr><td style="padding:26px 44px 0;"><div style="height:1px;background:#e2dccb;">&nbsp;</div></td></tr>
<tr><td style="padding:18px 44px 0;"><p style="margin:0;font-size:11.5px;line-height:1.9;color:#8b8371;">如您对本处理或相关条款有任何疑问，请查阅《服务条款》《隐私政策》《社群评论与网络暴力处理规范》。本服务根据所在国家（地区）及适用法律法规执行；使用本服务即视为您默认同意相关条款。</p></td></tr>
<tr><td style="padding:22px 44px 30px;"><img src="https://inukasastudio.com/img/inukasa-wordmark-a.svg" width="84" alt="INUKASA" style="display:block;width:84px;height:auto;opacity:.55;">
<p style="margin:12px 0 0;font-size:10.5px;line-height:1.8;color:#b3ab9c;">此邮件由系统自动发送，请勿直接回复。</p></td></tr>
</table>
<div style="margin-top:20px;font-size:11px;letter-spacing:.3em;color:#a8a192;">山水间 · 与您执手</div>
</td></tr></table></body></html>
`;
}
// 申诉回复（驳回）邮件 —— 同上定版
export function appealRejectedMailHtml(opts:{receiptId:string}):string{
 const {receiptId}=opts;
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>申诉审核结果 — 犬笠工作室</title></head>
<body style="margin:0;padding:0;background:#eeeadf;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eeeadf;padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#faf7ef;border:1px solid #e2dccb;border-radius:14px;overflow:hidden;font-family:'Songti SC','SimSun',Georgia,serif;">
<tr><td style="padding:32px 44px 0;"><img src="https://inukasastudio.com/img/inukasa-wordmark-a.svg" width="140" alt="INUKASA" style="display:block;width:140px;height:auto;"><div style="margin-top:8px;font-size:10px;letter-spacing:.34em;color:#8b8371;font-family:Arial,sans-serif;">犬笠工作室 · SECURITY TEAM</div></td></tr>
<tr><td style="padding:24px 44px 0;"><div style="height:1px;background:#e2dccb;">&nbsp;</div></td></tr>
<tr><td style="padding:28px 44px 0;"><div style="font-size:18px;font-weight:600;color:#1f1e1c;">申诉审核结果</div></td></tr>
<tr><td style="padding:20px 44px 0;">
<p style="margin:0 0 14px;font-size:14px;line-height:1.9;color:#3d3a30;">您好：</p>
<p style="margin:0 0 14px;font-size:14px;line-height:1.9;color:#3d3a30;">感谢您抽出时间提交申诉，经安全团队仔细审核，我们决定不恢复您对 INUKASA 的访问权限。因为您违反了我们的《用户协议》。</p>
<p style="margin:0 0 14px;font-size:14px;line-height:1.9;color:#3d3a30;">此为最终决定，意味着您无法继续申请复审。团队也无法受理来自于您提供的更多关于此决策的信息及反馈。</p>
<p style="margin:0;font-size:14px;line-height:1.9;color:#3d3a30;">您的数据是安全的。我们致力于保障您的个人数据及隐私安全。</p></td></tr>
<tr><td style="padding:30px 44px 0;"><div style="font-size:14px;color:#3d3a30;">您可以：</div>
<div style="margin-top:12px;"><a href="https://inukasastudio.com" style="display:inline-block;width:168px;text-align:center;padding:9px 0;box-sizing:border-box;border:1px solid #b9b09a;border-radius:4px;color:#3d3a30;text-decoration:none;font-size:13px;">下载账户数据</a></div><div style="margin-top:10px;"><a href="https://inukasastudio.com" style="display:inline-block;width:168px;text-align:center;padding:9px 0;box-sizing:border-box;border:1px solid #b9b09a;border-radius:4px;color:#a8392a;text-decoration:none;font-size:13px;">删除账户数据</a></div></td></tr>
<tr><td style="padding:30px 44px 0;"><p style="margin:0;font-size:14px;line-height:1.9;color:#3d3a30;">谨致问候<br>INUKASA · 安全团队</p></td></tr>
<tr><td style="padding:26px 44px 0;"><div style="height:1px;background:#e2dccb;">&nbsp;</div></td></tr>
<tr><td style="padding:18px 44px 0;"><p style="margin:0;font-size:11.5px;line-height:1.9;color:#8b8371;">回执号：${receiptId}</p></td></tr>
<tr><td style="padding:22px 44px 30px;"><img src="https://inukasastudio.com/img/inukasa-wordmark-a.svg" width="84" alt="INUKASA" style="display:block;width:84px;height:auto;opacity:.55;">
<p style="margin:12px 0 0;font-size:10.5px;line-height:1.8;color:#b3ab9c;">此邮件由系统自动发送，请勿直接回复。</p></td></tr>
</table>
<div style="margin-top:20px;font-size:11px;letter-spacing:.3em;color:#a8a192;">山水间 · 与您执手</div>
</td></tr></table></body></html>
`;
}

// 申诉回复（恢复）邮件 —— 同上定版
export function appealApprovedMailHtml(opts:{referenceId:string}):string{
 const {referenceId}=opts;
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>申诉审核结果 — 犬笠工作室</title></head>
<body style="margin:0;padding:0;background:#eeeadf;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eeeadf;padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#faf7ef;border:1px solid #e2dccb;border-radius:14px;overflow:hidden;font-family:'Songti SC','SimSun',Georgia,serif;">
<tr><td style="padding:32px 44px 0;"><img src="https://inukasastudio.com/img/inukasa-wordmark-a.svg" width="140" alt="INUKASA" style="display:block;width:140px;height:auto;"><div style="margin-top:8px;font-size:10px;letter-spacing:.34em;color:#8b8371;font-family:Arial,sans-serif;">犬笠工作室 · SECURITY TEAM</div></td></tr>
<tr><td style="padding:24px 44px 0;"><div style="height:1px;background:#e2dccb;">&nbsp;</div></td></tr>
<tr><td style="padding:28px 44px 0;"><div style="font-size:18px;font-weight:600;color:#1f1e1c;">申诉审核结果</div></td></tr>
<tr><td style="padding:20px 44px 0;">
<p style="margin:0 0 14px;font-size:14px;line-height:1.9;color:#3d3a30;">您好：</p>
<p style="margin:0;font-size:14px;line-height:1.9;color:#3d3a30;">早些时候您因《用户协议》而被停用账号，团队收到了您的申诉材料，我们对此展开了调查和核实，发现犯了一个错误，现已恢复您对 INUKASA 的访问权限。对此给您带来的不便，我们深感歉意。</p></td></tr>

<tr><td style="padding:30px 44px 0;"><p style="margin:0;font-size:14px;line-height:1.9;color:#3d3a30;">谨致问候<br>INUKASA · 安全团队</p></td></tr>
<tr><td style="padding:26px 44px 0;"><div style="height:1px;background:#e2dccb;">&nbsp;</div></td></tr>
<tr><td style="padding:18px 44px 0;"><p style="margin:0;font-size:11.5px;line-height:1.9;color:#8b8371;">参考单号：${referenceId}</p></td></tr>
<tr><td style="padding:22px 44px 30px;"><img src="https://inukasastudio.com/img/inukasa-wordmark-a.svg" width="84" alt="INUKASA" style="display:block;width:84px;height:auto;opacity:.55;">
<p style="margin:12px 0 0;font-size:10.5px;line-height:1.8;color:#b3ab9c;">此邮件由系统自动发送，请勿直接回复。</p></td></tr>
</table>
<div style="margin-top:20px;font-size:11px;letter-spacing:.3em;color:#a8a192;">山水间 · 与您执手</div>
</td></tr></table></body></html>
`;
}

export function receiptMailHtml(p:{date:string;item:string;orderNo:string;orderTime:string;price:string;total:string;payment:string}) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>购买收据 — INUKASA</title></head>
<body style="margin:0;padding:0;background:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e4e3df;padding:36px 12px;"><tr><td align="center">
<table role="presentation" width="440" cellpadding="0" cellspacing="0" style="width:440px;max-width:440px;background:transparent;font-family:-apple-system,'PingFang SC','Microsoft YaHei',Helvetica,Arial,sans-serif;color:#1a1a1a;">
<tr><td style="padding:0;"><img src="https://inukasastudio.com/img/claude-receipt-top.svg" width="440" alt="" style="display:block;width:102%;max-width:none;margin-left:-1%;height:auto;"><div style="padding:26px 34px 30px;background:#fdfcf8;">
<img src="https://inukasastudio.com/img/inukasa-wordmark-c.svg" width="150" alt="inukasa" style="display:block;width:150px;height:auto;">
<div style="margin-top:26px;font-size:30px;font-weight:700;letter-spacing:.02em;">非常感谢</div>
<p style="margin:14px 0 0;font-size:14px;line-height:1.8;color:#333;">您在 ${{p.date}}，购买了「${{p.item}}」。</p>
<div style="margin-top:22px;font-size:13px;line-height:1.9;color:#555;">
<div>订单号：</div>
<div style="color:#1a1a1a;">${{p.orderNo}}</div>
<div>订购时间：${{p.orderTime}}</div></div>
<div style="margin-top:22px;border-top:1px solid #d9d9d9;"></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;font-size:13px;color:#888;">
<tr><td>商品</td><td align="right">价格</td></tr></table>
<div style="margin-top:12px;border-top:1px solid #d9d9d9;"></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;font-size:14px;">
<tr><td>纪念活动币一套<div style="margin-top:3px;font-size:12px;color:#888;">（铁质纪念币）</div></td>
<td align="right" valign="top">${{p.price}}（含税）</td></tr></table>
<div style="margin-top:16px;border-top:1px solid #d9d9d9;"></div>
<div style="margin-top:14px;text-align:right;font-size:15px;">总计：<span style="font-weight:700;">¥185</span>
<div style="margin-top:3px;font-size:12px;color:#888;">（内含¥0 增值税）</div></div>
<div style="margin-top:18px;border-top:1px solid #d9d9d9;"></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:14px;font-size:13px;color:#555;">
<tr><td>付款方式：</td><td align="right" style="color:#1a1a1a;"><img src="https://inukasastudio.com/img/mastercard-mark.svg" width="34" alt="Mastercard" style="display:inline-block;width:34px;height:auto;vertical-align:middle;margin-right:8px;">${{p.payment}}</td></tr></table>
<p style="margin:22px 0 0;font-size:13px;line-height:1.8;color:#555;">如遇到任何问题，请访问 <a href="https://inukasastudio.com" style="color:#1a1a1a;">犬笠工作室</a> 的网站。</p>
<div style="margin-top:30px;text-align:center;">
<img src="https://inukasastudio.com/img/inukasa-wordmark-a.svg" width="110" alt="INUKASA" style="display:block;margin:0 auto;width:110px;height:auto;">
<div style="margin-top:10px;font-size:12px;letter-spacing:.24em;color:#888;">一切热爱·从此开始</div></div>
<div style="margin-top:26px;border-top:1px solid #d9d9d9;"></div>
<div style="margin-top:16px;font-size:13px;line-height:2.1;">
<div><a href="https://inukasastudio.com" style="color:#1a1a1a;text-decoration:none;">查看您的购买记录</a></div>
<div><a href="https://inukasastudio.com" style="color:#1a1a1a;text-decoration:none;">查看关于 INUKASA 商城的退款政策以及服务条款</a></div></div>
<div style="margin-top:22px;font-size:12px;line-height:1.9;color:#999;">
<div>需要帮助吗 请访问 inukasstudio.com/store/help</div>
<div>请勿回复此邮件。</div>
<div>犬笠工作室™ 2026 | 保留所有权利</div></div>
</div><img src="https://inukasastudio.com/img/claude-receipt-bottom.svg" width="440" alt="" style="display:block;width:102%;max-width:none;margin-left:-1%;height:auto;"></td></tr></table>
</td></tr></table></body></html>
`;
}
