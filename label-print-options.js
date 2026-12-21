function planStickerPages(quantity, firstSlots)
{
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 500)
        throw new Error('Total selected quantity must be 1–500');
    if (!firstSlots.length || firstSlots.length > quantity)
        throw new Error('Select at least one sticker and no more than the label quantity.');
    let next = 0;
    const pages = [Array(16).fill(null)];
    for (const slot of firstSlots) pages[0][slot] = next++;
    while (next < quantity)
    {
        const page = Array(16).fill(null);
        for (let slot = 0; slot < 16 && next < quantity; slot++) page[slot] = next++;
        pages.push(page);
    }
    return pages;
}
function createLabelPrintOptions(allCards)
{
    const $ = id => document.getElementById(id);
    const scope = () => $('print-scope').value;
    const cards = () => allCards().filter(card => scope() === 'all' || card.dataset.type === scope());
    const manual = () => $('print-mode').value === 'manual';
    const selection = createStickerSelection($('sticker-grid'), $('select-all'), $('clear-selection'), refresh);
    function positions(quantity)
    {
        return planStickerPages(quantity, manual() ? selection.slots() : Array.from({length:Math.min(quantity,16)}, (_,i) => i));
    }
    function refresh()
    {
        $('manual-controls').hidden = !manual();
        const quantity = cards().reduce((sum, card) => sum + Number(card.querySelector('.vqty').value), 0);
        const total = allCards().reduce((sum, card) => sum + Number(card.querySelector('.vqty').value), 0);
        let message = `${quantity} selected labels · ${total} labels in complete list`;
        try
        {
            const pages = positions(quantity);
            message += ` · ${pages.length} A4 sheet(s)`;
            $('generate').disabled = false;
        }
        catch (error)
        {
            message += ' · ' + error.message;
            $('generate').disabled = true;
        }
        $('count').textContent = message;
    }
    $('print-scope').addEventListener('change', refresh);
    $('print-mode').addEventListener('change', refresh);
    return {scope, cards, positions, refresh};
}
