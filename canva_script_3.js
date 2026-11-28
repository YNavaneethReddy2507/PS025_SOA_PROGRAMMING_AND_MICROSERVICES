const lang = navigator.language ? navigator.language : 'en';
  let footerRequest;
  window.canva_loadFooterHtml = () => footerRequest ??= fetch('_footer?lang=' + encodeURIComponent(lang)).then(response => {
    if (response.status !== 200) {
      throw new Error('Footer request failed');
    }
    return response.text();
  }).catch(error => {
    footerRequest = undefined;
    throw error;
  });
  window.canva_installFooter = (container) => {
    if (!(container instanceof HTMLDivElement)) {
      return;
    }
    window.canva_loadFooterHtml().then(footerStr => {
      container.innerHTML = '';
      const div = document.createElement('div');
      div.innerHTML = footerStr;
      for (const child of [...div.children]) {
        if (child.tagName.toLowerCase() !== 'script') {
          container.append(child);
        }
      }

      (() => { !function(){"use strict";const o={active:"active"},t={modalBackdrop:"modal_backdrop",termsAndConditionsModal:"modal",termsAndConditionsModalCloseButton:"form_close_initial",reportButton:"form_report",privacyPolicyModal:"privacy_policy_modal",privacyPolicyModalCloseButton:"form_close_privacy_policy",termsAndSupportFooterButton:"report_button",privacyPolicyFooterButton:"privacy_policy_button"};function e({root:e,getSiteUrl:c,openReport:n}){const l=e.getElementById(t.modalBackdrop);null!=l&&(function({root:e,modalBackdrop:c,getSiteUrl:n,openReport:l}){const i=e.getElementById(t.termsAndConditionsModal),r=e.getElementById(t.termsAndConditionsModalCloseButton),a=e.getElementById(t.reportButton),s=e.getElementById(t.termsAndSupportFooterButton);if(null==i||null==r||null==a||null==s)return;a.onclick=()=>{const{origin:o,pathname:t}=new URL(n()),e=a.dataset.reportUrl+encodeURIComponent(o+t);l(e)};const d=()=>{c.classList.remove(o.active),i.classList.remove(o.active),s.classList.remove(o.active),s.focus(),c.onclick=null};r.onclick=d,s.onclick=()=>{c.classList.add(o.active),c.onclick=d,i.classList.add(o.active),s.classList.add(o.active)}}({root:e,modalBackdrop:l,getSiteUrl:c,openReport:n}),function({root:e,modalBackdrop:c}){const n=e.getElementById(t.privacyPolicyModal),l=e.getElementById(t.privacyPolicyModalCloseButton),i=e.getElementById(t.privacyPolicyFooterButton);if(null==n||null==l||null==i)return;const r=()=>{c.classList.remove(o.active),n.classList.remove(o.active),i.classList.remove(o.active),i.focus(),c.onclick=null};l.onclick=r,i.onclick=()=>{c.classList.add(o.active),c.onclick=r,n.classList.add(o.active),i.classList.add(o.active)}}({root:e,modalBackdrop:l}))}!function({root:o,openReport:t}){e({root:o,getSiteUrl:()=>o.URL,openReport:t})}({root:document,openReport:o=>{window.open(o)}})}(); })();
    }).catch(() => {});
  }