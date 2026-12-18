// Positions are centres in the playable sky, excluding the buttons at its edges.
window.skyLayout = function skyLayout(width, height, entries) {
    const count = entries.length;
    if (!count) return [];

    const aspect = 1.62; // Nameplate, balloon, basket and idle motion.
    let columns = 1;
    let size = 0;

    // Reserve some vertical space to stagger the columns, even at full capacity.
    for (let lanes = 1; lanes <= count; lanes++) {
        const rows = Math.ceil(count / lanes);
        const candidate = Math.min(
            width / (lanes * 1.15),
            height / (aspect * (rows + (rows === 1 ? 0.9 : 0.5)))
        );
        if (candidate > size) {
            columns = lanes;
            size = candidate;
        }
    }

    const rows = Math.ceil(count / columns);
    const rigHeight = size * aspect;
    // A single row leaves more of the scenery exposed at both edges.
    const laneWidth = width / (columns + (rows === 1 ? 1 : 0));
    const pitch = Math.max(size * 1.05, Math.min(laneWidth, size * 1.85));
    const step = height / (rows + 0.4);
    const stagger = height - rigHeight - (rows - 1) * step;
    const slots = [];

    // Keep the open, asymmetric composition for small groups. Larger groups
    // repeat a low-discrepancy sequence so neighbouring lanes start far apart.
    const offsets = [
        [], [0.50], [0.82, 0.18], [0.90, 0.08, 0.53],
        [0.72, 0.08, 0.94, 0.32], [0.96, 0.17, 0.54, 0.03, 0.83]
    ];
    for (let col = 0; col < columns; col++) {
        const phase = offsets[columns]?.[col] ?? (0.82 + col * 0.618034) % 1;
        // Spread a partial row across the sky instead of leaving a blank corner.
        const length = Math.round((col + 1) * count / columns) - Math.round(col * count / columns);
        const centreX = width / 2 + (col - (columns - 1) / 2) * pitch;
        const centreY = height / 2 + (phase - 0.5) * stagger;
        for (let row = 0; row < length; row++) {
            // A fixed drift looks natural and stays put across score updates.
            // Each craft stays within its lane, and rows never intersect.
            const drift = rows === 1 ? 0 : Math.sin(col * 4.1 + row * 2.4 + 1.3) * (pitch - size) * 0.36;
            slots.push({
                x: centreX + drift,
                y: centreY + (row - (length - 1) / 2) * step,
                size
            });
        }
    }

    // Ties keep their insertion order. Return positions in the caller's order.
    slots.sort((a, b) => a.y - b.y);
    const ranked = entries.map((entry, index) => index)
        .sort((a, b) => entries[b].points - entries[a].points);
    const result = [];
    ranked.forEach((index, rank) => { result[index] = slots[rank]; });
    return result;
};
