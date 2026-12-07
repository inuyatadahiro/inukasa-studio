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
