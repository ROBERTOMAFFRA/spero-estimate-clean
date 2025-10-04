// Simple client-side logic to add/remove rows and calculate totals
function money(v){ return Number(v || 0).toFixed(2); }

function recalcTotal(){
    const rows = document.querySelectorAll('#items-body tr');
    let total = 0;
    rows.forEach(r=>{
        const val = parseFloat(r.querySelector('.val').value || 0);
        if (!isNaN(val)) total += val;
    });
    document.getElementById('total').textContent = money(total);
}

function addRow(name='', value=''){
    const tbody = document.getElementById('items-body');
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td><input class="name" type="text" value="${name}"></td>
        <td><input class="val" type="number" step="0.01" value="${value}"></td>
        <td><button class="del">Delete</button></td>
    `;
    tbody.appendChild(tr);

    tr.querySelector('.val').addEventListener('input', recalcTotal);
    tr.querySelector('.del').addEventListener('click', (e)=>{ tr.remove(); recalcTotal(); });
    recalcTotal();
}

document.addEventListener('DOMContentLoaded', ()=>{
    document.getElementById('add-row').addEventListener('click', ()=> addRow('','0.00'));
    document.getElementById('export-json').addEventListener('click', ()=>{
        const items = Array.from(document.querySelectorAll('#items-body tr')).map(tr=>({
            name: tr.querySelector('.name').value,
            value: parseFloat(tr.querySelector('.val').value || 0)
        }));
        const blob = new Blob([JSON.stringify({items}, null, 2)], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'estimate.json';
        a.click();
        URL.revokeObjectURL(url);
    });

    document.getElementById('send-server').addEventListener('click', async ()=>{
        const items = Array.from(document.querySelectorAll('#items-body tr')).map(tr=>({
            name: tr.querySelector('.name').value,
            value: parseFloat(tr.querySelector('.val').value || 0)
        }));
        const respEl = document.getElementById('server-response');
        respEl.style.display = 'block';
        respEl.textContent = 'Sending...';
        try {
            const r = await fetch('/estimates', {
                method: 'POST',
                headers: {'Content-Type':'application/json'},
                body: JSON.stringify({items})
            });
            const data = await r.json();
            respEl.innerHTML = '<pre>'+JSON.stringify(data, null, 2)+'</pre>';
            document.getElementById('total').textContent = Number(data.total).toFixed(2);
        } catch(err){
            respEl.textContent = 'Error: ' + err.message;
        }
    });

    // Add one starter row
    addRow('Example item', '0.00');
});