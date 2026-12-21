function parseCSV(text) {
    const rows = [];
    let row = [], field = '', quoted = false, closed = false;
    text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    for (let i = 0; i <= text.length; i++) {
        const ch = text[i] ?? '\n';
        if (quoted) {
            if (ch === '"') {
                if (text[i + 1] === '"') {
                    field += '"';
                    i++;
                }
                else {
                    quoted = false;
                    closed = true;
                }
            }
            else
                field += ch;
        }
        else if (ch === ',' || ch === '\n') {
            row.push(field);
            field = '';
            closed = false;
            if (ch === '\n') {
                if (row.length !== 1 || row[0] !== '')
                    rows.push(row);
                row = [];
            }
        }
        else if (ch === '"' && !field && !closed)
            quoted = true;
        else if (ch === '"' || closed)
            throw Error('Malformed quoted field.');
        else
            field += ch;
        if (row.length > 100 || rows.length > 20001)
            throw Error('Limit of 100 columns and 20,000 records.');
    }
    if (quoted || rows.length < 2 || rows.some(r => r.length !== rows[0].length))
        throw Error('Check the header, quotes and number of fields in each row.');
    return rows;
}
function summarize(rows, key, value) {
    const groups = new Map();
    for (const row of rows) {
        const group = row[key] || '(empty)';
        groups.set(group, (groups.get(group) || 0) + (value < 0 ? 1 : Number(row[value])));
    }
    return [...groups].sort((a, b) => b[1] - a[1]);
}
if (typeof module !== 'undefined')
    module.exports = { parseCSV, summarize };
