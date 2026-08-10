/* ============================================================
   WCSPL — "Workie" rule-based FAQ chatbot
   No backend, no AI API — pure decision tree + contact fallback.
============================================================ */
(function () {
  var WHATSAPP = 'https://wa.me/918527381783';
  var EMAIL_INFO = 'info@wcspl.net';
  var EMAIL_SUPPORT = 'support@wcspl.net';

  var contactCardHTML =
    '<div class="wc-contact-card">' +
      '<a class="wc-contact-row" href="' + WHATSAPP + '" target="_blank" rel="noopener">' +
        '<span class="ico"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.5 8.5 0 0 1-11.8 7.8L3 21l1.7-6.2A8.5 8.5 0 1 1 21 11.5z"/></svg></span>' +
        'WhatsApp us — 85273 81783</a>' +
      '<a class="wc-contact-row" href="mailto:' + EMAIL_INFO + '">' +
        '<span class="ico"><svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg></span>' +
        EMAIL_INFO + '</a>' +
      '<a class="wc-contact-row" href="mailto:' + EMAIL_SUPPORT + '">' +
        '<span class="ico"><svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></span>' +
        EMAIL_SUPPORT + ' (support)</a>' +
    '</div>';

  var TREE = {
    root: {
      bot: "Hi, I'm Workie, WCSPL's virtual assistant. What would you like to know?",
      opts: [
        { label: 'What services do you offer?', next: 'services' },
        { label: 'How much does it cost?', next: 'pricing' },
        { label: 'Do you offer IT training?', next: 'training' },
        { label: 'I want to work with WCSPL', next: 'careers' },
        { label: 'Talk to a human', next: 'human' }
      ]
    },
    services: {
      bot: "We work across four families — <strong>Advise</strong> (IT strategy, digital transformation), <strong>Build</strong> (software, cloud, data & AI, ERP/CRM, DevOps), <strong>Secure &amp; Run</strong> (cybersecurity, managed IT) and <strong>Enable</strong> (staffing, training, automation). Full breakdown on our <a href='services.html'>Services page</a>.",
      opts: [
        { label: 'Which one fits my business?', next: 'human' },
        { label: '← Back to main menu', next: 'root' }
      ]
    },
    pricing: {
      bot: "Pricing depends on scope — a one-off Power BI dashboard and a full cloud migration aren't priced the same way! The fastest path is a free scoping call: tell us what you need on the <a href='contact.html'>Contact page</a> and we'll send a quote within 1 business day.",
      opts: [
        { label: 'Get a quote', next: 'quote' },
        { label: '← Back to main menu', next: 'root' }
      ]
    },
    quote: {
      bot: "Great — head to our <a href='contact.html'>Contact form</a> and pick the service you're interested in. Or, if it's urgent:",
      opts: [{ label: '← Back to main menu', next: 'root' }],
      contact: true
    },
    training: {
      bot: "Yes! Instructor-led live, on-site, and self-paced tracks in SQL Server, Power BI, Cloud, DevOps, Cybersecurity and Generative AI literacy — plus certification prep. See <a href='services.html#enable'>IT Training &amp; Enablement</a>.",
      opts: [
        { label: 'Ask about a custom cohort', next: 'human' },
        { label: '← Back to main menu', next: 'root' }
      ]
    },
    careers: {
      bot: "We're always glad to hear from good people — consultants, engineers, trainers. Send your CV and a line about what you do best to <a href='mailto:info@wcspl.net'>info@wcspl.net</a>.",
      opts: [{ label: '← Back to main menu', next: 'root' }]
    },
    human: {
      bot: "Of course — here's the fastest way to reach the team directly:",
      opts: [{ label: '← Back to main menu', next: 'root' }],
      contact: true
    },
    fallback: {
      bot: "I'm a simple assistant and best with quick topics — pick one below, or go straight to a human:",
      opts: [
        { label: 'What services do you offer?', next: 'services' },
        { label: 'How much does it cost?', next: 'pricing' },
        { label: 'Do you offer IT training?', next: 'training' },
        { label: 'Talk to a human', next: 'human' }
      ]
    }
  };

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function build() {
    var wrap = el('div', '');
    wrap.id = 'wc-bot';
    wrap.innerHTML =
      '<div id="wc-bot-tip">Need help? Ask Workie</div>' +
      '<button id="wc-bot-toggle" aria-label="Open chat assistant">' +
        '<svg class="wc-chat-ico" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M12 5V2.5" stroke="#fff" stroke-width="1.6"/>' +
          '<circle cx="12" cy="2" r="1.2" fill="#fff"/>' +
          '<rect x="3.5" y="5" width="17" height="15" rx="6" fill="rgba(255,255,255,.16)" stroke="#fff" stroke-width="1.6"/>' +
          '<rect x="1.5" y="10.5" width="2" height="4.5" rx="1" fill="#fff"/>' +
          '<rect x="20.5" y="10.5" width="2" height="4.5" rx="1" fill="#fff"/>' +
          '<circle cx="9" cy="12.5" r="1.6" fill="#fff"/>' +
          '<circle cx="15" cy="12.5" r="1.6" fill="#fff"/>' +
          '<path d="M9 17c1 .8 5 .8 6 0" stroke="#fff" stroke-width="1.6"/>' +
        '</svg>' +
        '<svg class="wc-close-ico" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
        '<span id="wc-bot-dot"></span>' +
      '</button>' +
      '<div id="wc-panel" role="dialog" aria-label="WCSPL chat assistant">' +
        '<div id="wc-panel-head">' +
          '<div id="wc-avatar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
            '<path d="M12 5V2.5" stroke="#fff" stroke-width="1.6"/>' +
            '<circle cx="12" cy="2" r="1.2" fill="#fff"/>' +
            '<rect x="3.5" y="5" width="17" height="15" rx="6" fill="rgba(255,255,255,.16)" stroke="#fff" stroke-width="1.6"/>' +
            '<rect x="1.5" y="10.5" width="2" height="4.5" rx="1" fill="#fff"/>' +
            '<rect x="20.5" y="10.5" width="2" height="4.5" rx="1" fill="#fff"/>' +
            '<circle cx="9" cy="12.5" r="1.6" fill="#fff"/>' +
            '<circle cx="15" cy="12.5" r="1.6" fill="#fff"/>' +
            '<path d="M9 17c1 .8 5 .8 6 0" stroke="#fff" stroke-width="1.6"/>' +
          '</svg></div>' +
          '<div id="wc-panel-head-text"><div class="name">Workie — WCSPL Assistant</div><div class="status">Online now</div></div>' +
        '</div>' +
        '<div id="wc-body"></div>' +
        '<div id="wc-footer"><div id="wc-quick"></div></div>' +
      '</div>';
    document.body.appendChild(wrap);
    return wrap;
  }

  function init() {
    var wrap = build();
    var toggle = document.getElementById('wc-bot-toggle');
    var body = document.getElementById('wc-body');
    var quick = document.getElementById('wc-quick');
    var opened = false;

    toggle.addEventListener('click', function () {
      wrap.classList.toggle('open');
      if (wrap.classList.contains('open') && !opened) {
        opened = true;
        setTimeout(function () { renderNode('root', true); }, 250);
      }
    });

    function addBotBubble(html) {
      var row = el('div', 'wc-row bot');
      row.appendChild(el('div', 'wc-bubble', html));
      body.appendChild(row);
      body.scrollTop = body.scrollHeight;
    }
    function addUserBubble(text) {
      var row = el('div', 'wc-row user');
      row.appendChild(el('div', 'wc-bubble', text));
      body.appendChild(row);
      body.scrollTop = body.scrollHeight;
    }
    function showTyping(cb) {
      var row = el('div', 'wc-row bot');
      var t = el('div', 'wc-typing', '<span></span><span></span><span></span>');
      row.appendChild(t);
      body.appendChild(row);
      body.scrollTop = body.scrollHeight;
      setTimeout(function () { row.remove(); cb(); }, 550 + Math.random() * 300);
    }

    function renderNode(key, isFirst) {
      var node = TREE[key];
      quick.innerHTML = '';
      var doRender = function () {
        addBotBubble(node.bot);
        if (node.contact) {
          var cr = el('div', 'wc-row bot');
          cr.innerHTML = contactCardHTML;
          body.appendChild(cr);
          body.scrollTop = body.scrollHeight;
        }
        var optsRow = el('div', 'wc-row bot');
        var optsWrap = el('div', 'wc-opts');
        node.opts.forEach(function (o) {
          var btn = el('button', 'wc-opt', o.label);
          btn.addEventListener('click', function () {
            addUserBubble(o.label);
            optsRow.remove();
            showTyping(function () { renderNode(o.next); });
          });
          optsWrap.appendChild(btn);
        });
        optsRow.appendChild(optsWrap);
        body.appendChild(optsRow);
        body.scrollTop = body.scrollHeight;
      };
      if (isFirst) showTyping(doRender); else doRender();
    }

    ['Services', 'Pricing', 'Training', 'Talk to human'].forEach(function (label) {
      var map = { Services: 'services', Pricing: 'pricing', Training: 'training', 'Talk to human': 'human' };
      var btn = document.createElement('button');
      btn.textContent = label;
      btn.addEventListener('click', function () {
        if (!wrap.classList.contains('open')) { wrap.classList.add('open'); opened = true; }
        addUserBubble(label);
        showTyping(function () { renderNode(map[label]); });
      });
      quick.appendChild(btn);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
