function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function welcomeEmailTemplate({ name, role }) {
  const safeName = escapeHtml(name);
  const safeRole = escapeHtml(role);
  return {
    subject: 'Welcome to CampusDesk — Your Campus Operations Account',
    text: `Hello ${name}, welcome to CampusDesk as ${role}. You can now report lost/found items, submit facility complaints, and volunteer for campus events.`,
    html: `
      <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e8eaee; border-radius: 12px; padding: 32px;">
        <div style="font-size: 20px; font-weight: 700; color: #299D91; margin-bottom: 16px;">CAMPUSdesk</div>
        <h2 style="margin: 0 0 12px; color: #191919; font-size: 20px;">Welcome aboard, ${safeName}</h2>
        <p style="margin: 0 0 16px; color: #475467; line-height: 1.6;">
          Your CampusDesk account is active with the <strong>${safeRole}</strong> role. Use the portal to track lost and found items, log facility maintenance requests, volunteer for campus events, and chat in real time with campus support.
        </p>
        <div style="padding: 14px 16px; background: #F4F5F7; border-radius: 8px; color: #344054; font-size: 13px;">
          Real-time notifications are active across your dashboard whenever item matches or status updates occur.
        </div>
      </div>
    `,
  };
}

export function statusUpdateEmailTemplate({ name, entityType, title, newStatus, notes }) {
  const safeName = escapeHtml(name);
  const safeEntity = escapeHtml(entityType);
  const safeTitle = escapeHtml(title);
  const safeStatus = escapeHtml(newStatus);
  const safeNotes = notes ? escapeHtml(notes) : '';

  return {
    subject: `CampusDesk Update: ${title} is now ${newStatus}`,
    text: `Hello ${name}, your ${entityType} "${title}" status was updated to ${newStatus}. ${notes ? `Notes: ${notes}` : ''}`,
    html: `
      <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e8eaee; border-radius: 12px; padding: 32px;">
        <div style="font-size: 20px; font-weight: 700; color: #299D91; margin-bottom: 16px;">CAMPUSdesk</div>
        <h2 style="margin: 0 0 10px; color: #191919; font-size: 18px;">${safeEntity} Status Updated</h2>
        <p style="margin: 0 0 16px; color: #475467; line-height: 1.6;">
          Hi ${safeName}, the status of <strong>${safeTitle}</strong> has been updated to <strong style="color: #299D91;">${safeStatus}</strong>.
        </p>
        ${safeNotes ? `<p style="margin: 0; padding: 12px; background: #F4F5F7; border-radius: 8px; color: #344054; font-size: 13px;">Note: ${safeNotes}</p>` : ''}
      </div>
    `,
  };
}

export function keywordMatchEmailTemplate({ name, itemTitle, matchedTitle, keywords }) {
  return {
    subject: `CampusDesk Match Alert: Possible match for "${itemTitle}"`,
    text: `Hi ${name}, a newly posted campus item "${matchedTitle}" matches keywords (${keywords.join(', ')}) from your post "${itemTitle}". Open CampusDesk to review.`,
    html: `
      <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e8eaee; border-radius: 12px; padding: 32px;">
        <div style="font-size: 20px; font-weight: 700; color: #299D91; margin-bottom: 16px;">CAMPUSdesk</div>
        <h2 style="margin: 0 0 10px; color: #191919; font-size: 18px;">Potential Lost &amp; Found Match</h2>
        <p style="margin: 0 0 14px; color: #475467; line-height: 1.6;">
          Hi ${escapeHtml(name)}, a post titled <strong>${escapeHtml(matchedTitle)}</strong> matched your report <strong>${escapeHtml(itemTitle)}</strong>.
        </p>
        <p style="margin: 0; color: #667085; font-size: 13px;">Matched keywords: ${escapeHtml(keywords.join(', '))}</p>
      </div>
    `,
  };
}
