'use strict';

// Use the same centre line for placement, connector tests and both wheelsets.
function forestPoint(piece, distance, placement = piece.placement) {
  const r = FOREST.radius;
  const half = (r + 0.67) / 2;
  const bendAngle = piece.bend ? distance / r : 0;
  const x = piece.bend ? r * Math.sin(bendAngle) - half : distance - piece.length / 2;
  const z = piece.bend ? r * Math.cos(bendAngle) - half : 0;
  const angle = piece.turn * QUARTER;
  return {
    x: placement.x + x * Math.cos(angle) + z * Math.sin(angle),
    z: placement.z + z * Math.cos(angle) - x * Math.sin(angle),
    angle: angle + bendAngle
  };
}

function ports(piece, placement = piece.placement) {
  const start = forestPoint(piece, 0, placement);
  start.angle += Math.PI;
  return [start, forestPoint(piece, piece.length, placement)];
}

function separation(a,b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function joins(a,b) {
  return separation(a,b) < 0.025 && Math.cos(a.angle - b.angle) < -0.99;
}

function openEnds(board, except) {
  const ends = [board.entrance, board.exit];
  for (const piece of board.pieces) {
    if (piece !== except && piece.placement) ends.push(...ports(piece));
  }
  return ends.filter(end => !ends.some(other => joins(end, other)));
}

function fitsBoard(board, piece, placement) {
  const ends = ports(piece, placement);
  const otherRails = board.pieces.filter(other => other !== piece && other.placement &&
    !ports(other).some(end => ends.some(port => joins(port,end))));
  // Interior samples exclude the shared seam between neighbouring pieces.
  for (let i = 0; i < 10; i++) {
    const p = forestPoint(piece, piece.length * (i + 0.5) / 10, placement);
    if (p.x < -2.25 || p.x > 4.92 || p.z < board.exit.z || p.z > 2.38) return false;
    if (separation(p, board.boulder) < 1.76) return false;
    if (p.x < board.entrance.x && Math.abs(p.z - board.entrance.z) < 0.95) return false;
    for (const other of otherRails) {
      for (let j = 0; j <= 8; j++) {
        if (separation(p, forestPoint(other,other.length*j/8)) < 1.23) return false;
      }
    }
  }
  return true;
}

function snapPlacement(board, piece, point) {
  let best = null;
  let nearest = 1.48;
  const local = ports(piece, { x:0, z:0 });
  for (const end of openEnds(board, piece)) {
    for (const port of local) {
      if (Math.cos(end.angle - port.angle) > -0.99) continue;
      const position = { x:end.x-port.x, z:end.z-port.z };
      const score = Math.min(separation(point,position),separation(point,end)+0.44);
      if (score < nearest && fitsBoard(board,piece,position)) {
        nearest = score;
        best = position;
      }
    }
  }
  return best;
}

function traceForest(board) {
  const rails = [];
  let end = board.entrance;
  let length = 0;
  const unused = new Set(board.pieces.filter(piece => piece.placement));
  while (unused.size) {
    const next = [...unused].find(piece => ports(piece).some(port => joins(end,port)));
    if (!next) break;
    const [a,b] = ports(next);
    const reverse = joins(end,b);
    rails.push({piece:next, reverse, start:length});
    length += next.length;
    end = reverse ? a : b;
    unused.delete(next);
  }
  const complete = joins(end, board.exit);
  function sample(distance) {
    if (distance <= 0) return board.approach.sample(distance);
    for (const rail of rails) {
      const d = distance - rail.start;
      if (d > rail.piece.length) continue;
      const p = forestPoint(rail.piece,rail.reverse ? rail.piece.length-d : d);
      if (rail.reverse) p.angle += Math.PI;
      return p;
    }
    return {x:end.x,z:end.z - (distance-length),angle:QUARTER};
  }
  return {complete, length, sample};
}
