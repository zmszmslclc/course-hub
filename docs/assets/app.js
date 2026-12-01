const inDocs = location.pathname.includes('/docs/');
export const BASE = inDocs ? '../' : './';

const DOC_LABELS = {
  'requirements': '项目要求',
  'document-requirements': '文档要求',
  'rubric': '评分标准',
  'submission': '提交说明'
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function docLink(id, doc, label) {
  return `<a href="view.html?id=${encodeURIComponent(id)}&doc=${encodeURIComponent(doc)}">${escapeHtml(label)}</a>`;
}

async function renderAssignments() {
  const list = document.getElementById('assignment-list');
  if (!list) return;

  try {
    const [assignmentsRes, versionsRes] = await Promise.all([
      fetch('data/assignments.json', { cache: 'no-store' }),
      fetch('data/versions.json', { cache: 'no-store' })
    ]);
    const items = await assignmentsRes.json();
    const versions = await versionsRes.json();

    const hint = document.getElementById('version-hint');
    if (hint && versions.assignments) {
      const latest = versions.assignments.map(a => a.latest).filter(Boolean);
      hint.textContent = latest.length ? `当前版本：${latest.join(' / ')}` : '';
    }

    if (!items.length) {
      list.innerHTML = '<p class="muted">暂无作业。</p>';
      return;
    }

    list.innerHTML = items.map((item) => {
      const links = Object.keys(DOC_LABELS)
        .filter(key => item.docs && item.docs[key] !== undefined)
        .map(key => docLink(item.id, key, item.docs[key] || DOC_LABELS[key]))
        .join('');
      const special = item.id === 'car'
        ? '<a href="car.html" style="font-weight:600">附加题主页 →</a>'
        : '';
      return `
        <article class="card">
          <div class="card-top">
            <span class="tag">${escapeHtml(item.latest || '')}</span>
            <span class="status">${escapeHtml(item.status || '')}</span>
          </div>
          <h3>${escapeHtml(item.title || item.id)}</h3>
          <p>${escapeHtml(item.summary || '')}</p>
          <p class="meta">截止：${escapeHtml(item.due || '待定')}</p>
          <div class="doc-links">${links}${special}</div>
        </article>`;
    }).join('');
  } catch (err) {
    list.innerHTML = `<p class="message error">无法读取作业清单：${escapeHtml(err.message)}</p>`;
  }
}

renderAssignments();
