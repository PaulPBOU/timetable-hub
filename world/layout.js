// Positions are centres in the playable sky, excluding the buttons at its edges.
window.skyLayout = function skyLayout(width, height, entries) {
    const count = entries.length;
    if (!count) return [];

    const aspect = 1.62; // Nameplate, balloon, basket and idle motion.
    const leadScale = 1.2;
    if (count === 1) {
        const size = Math.min(width, height / aspect) * 0.72;
        return [{ x: width / 2, y: size * aspect / 2, size }];
    }

    // An odd number of lanes puts the leader over one lane, an even
    // number over two. The wings can rise closer to the leader's height.
    const wingInset = count <= 5 ? 0.47 : 0.4;
    const middleInset = leadScale + 0.04;
    let best;
    for (let lanes = 1; lanes <= count; lanes++) {
        const middle = lanes % 2 ? 1 : 2;
        const wings = lanes - middle;
        const sideRows = Math.ceil((count - 1) / lanes);
        const middleRows = Math.ceil((count - 1 - wings) / lanes);
        const widthUnits = lanes + (middle === 1 ? leadScale - 1 : 0);
        const heightUnits = Math.max(
            middleInset + middleRows + 0.14,
            wingInset + sideRows + (count <= 5 ? 0.48 : 0.33)
        );
        const size = Math.min(width / (widthUnits * 1.1), height / (aspect * heightUnits));
        if (!best || size > best.size) {
            best = { lanes, wings, sideRows, middleRows, widthUnits, size };
        }
    }

    const { lanes, wings, sideRows, middleRows, widthUnits, size } = best;
    const rigHeight = size * aspect;
    const slots = [{ x: width / 2, y: rigHeight * leadScale / 2, size: size * leadScale }];
    const pitch = Math.max(size * 1.05, Math.min(width / (widthUnits + 0.5), size * 1.8));
    const offsets = [
        [], [0.5], [0.3, 0.7], count <= 3 ? [0.66, 0.5, 0.92] : [0.18, 0.58, 0.41],
        [0.06, 0.24, 0.72, 0.33], [0.95, 0.03, 0.48, 0.25, 0.79]
    ];
    // Distribute a partial row across the wings before using the shorter middle lanes.
    const rows = Math.floor((count - 1) / lanes);
    const extra = (count - 1) % lanes;
    const middle = lanes - wings;
    for (let col = 0; col < lanes; col++) {
        const distance = col - (lanes - 1) / 2;
        const central = Math.abs(distance) < 1;
        const index = central ? col - wings / 2 : (distance < 0 ? col : col - middle);
        const group = central ? middle : wings;
        const extras = central ? Math.max(0, extra - wings) : Math.min(extra, wings);
        const length = rows + Math.round((index + 1) * extras / group) - Math.round(index * extras / group);
        if (!length) continue;

        const middlePad = middle === 1 ? (leadScale - 1) * Math.sign(distance) / 2 : 0;
        const x = width / 2 + (distance + middlePad) * pitch;
        const inset = (central ? middleInset : wingInset) * rigHeight;
        const maxRows = central ? middleRows : sideRows;
        const free = height - inset - maxRows * rigHeight;
        const step = rigHeight + free * 0.45 / maxRows;
        const phase = offsets[lanes]?.[col] ?? (0.82 + col * 0.618034) % 1;
        const stagger = height - inset - rigHeight - (maxRows - 1) * step;
        const y = inset + rigHeight / 2 + phase * stagger + (maxRows - length) * step / 2;
        for (let row = 0; row < length; row++) {
            const drift = maxRows === 1 ? 0 : Math.sin(col * 4.1 + row * 2.4 + 1.3) * (pitch - size) * 0.35;
            slots.push({ x: x + drift, y: y + row * step, size });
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
