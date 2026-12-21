const $ = id => document.getElementById(id);
function notify(message) {
    $('notice').textContent = message;
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => $('notice').textContent = '', 3400);
}
function download(blob, name) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
let headers, records, summary;
const number = n => n.toLocaleString('en-US', { maximumFractionDigits: 4 });
function render() {
    const key = +$('group').value, value = +$('measure').value, query = $('search').value.toLowerCase();
    const rows = records.filter(r => r.some(cell => cell.toLowerCase().includes(query)));
    summary = summarize(rows, key, value);
    const max = Math.max(1e-10, ...summary.map(([, n]) => Math.abs(n)));
    $('label').textContent = (value < 0 ? 'Count' : 'Sum of ' + headers[value]) + ' by ' + headers[key];
    $('total').textContent = number(summary.reduce((s, r) => s + r[1], 0));
    $('count').textContent = `${rows.length} of ${records.length} ${records.length === 1 ? 'row' : 'rows'} · ${summary.length} ${summary.length === 1 ? 'group' : 'groups'}${summary.length > 10 ? ' · Top 10 shown' : ''}`;
    $('bars').replaceChildren();
    for (const [name, n] of summary.slice(0, 10)) {
        const line = document.createElement('div');
        line.className = 'bar';
        line.innerHTML = '<span></span><div><i></i></div><b></b>';
        line.firstChild.textContent = name;
        line.firstChild.title = name;
        line.lastChild.textContent = number(n);
        const bar = line.querySelector('i');
        bar.style.width = Math.abs(n) / max * 100 + '%';
        if (n < 0)
            bar.style.background = '#e45544';
        $('bars').append(line);
    }
    $('rows').replaceChildren();
    [headers, ...rows.slice(0, 100)].forEach((row, i) => {
        const tr = document.createElement('tr');
        for (const cell of row) {
            const td = document.createElement(i ? 'td' : 'th');
            td.textContent = cell;
            tr.append(td);
        }
        $('rows').append(tr);
    });
}
function load(text, name) {
    try {
        [headers, ...records] = parseCSV(text);
        $('name').textContent = name;
        $('search').value = '';
        $('group').replaceChildren();
        $('measure').replaceChildren(new Option('Row count', '-1'));
        headers.forEach((h, i) => {
            $('group').append(new Option(h, String(i)));
            if (records.every(r => r[i].trim() !== '' && Number.isFinite(Number(r[i]))))
                $('measure').append(new Option('Sum of ' + h, String(i)));
        });
        $('group').value = '0';
        $('measure').value = $('measure').lastChild.value;
        render();
    }
    catch (e) {
        notify(e.message);
    }
}
async function read(file) {
    if (!file)
        return;
    if (file.size > 2000000)
        return notify('Choose a CSV up to 2 MB.');
    try {
        load(await file.text(), file.name);
    }
    catch {
        notify('Could not read that file.');
    }
}
$('sample').onclick = () => load(`Market,Channel,Orders,Revenue
Singapore,Search,92,8640
Australia,Social,61,5400
Japan,Direct,77,7390
Singapore,Direct,42,3120
India,Social,48,3640
Germany,Search,30,2890
Australia,Direct,29,2150`, 'Sample orders.csv');
$('upload').onclick = () => $('file').click();
$('file').onchange = e => { read(e.target.files[0]); e.target.value = ''; };
window.ondragover = e => e.preventDefault();
window.ondrop = e => { e.preventDefault(); read(e.dataTransfer.files[0]); };
$('group').onchange = $('measure').onchange = $('search').oninput = render;
$('save').onclick = () => download(new Blob([JSON.stringify({ metric: $('label').textContent, groups: summary }, null, 2)], { type: 'application/json' }), 'summary.json');
$('sample').click();
