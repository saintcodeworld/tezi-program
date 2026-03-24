
import { Item, PlacedItem, Truck, PackingResult, AlgorithmMode, Dimensions, DimensionUnit, WeightUnit } from '../types';
import { TRUCK_DIMENSIONS, TRUCK_LIMITS, ITEM_COLORS } from '../constants';

// --- Parsing Logic ---

const COLUMN_KEYWORDS = {
  item: ['description', 'item', 'product', 'goods', 'name', 'desc'],
  quantity: ['qty', 'quantity', 'amount', 'count', 'q'],
  weight: ['weight', 'weights', 'wt', 'mass'],
  length: ['l', 'length', 'lengths', 'len'],
  width: ['w', 'width', 'widths'],
  height: ['h', 'height', 'heights', 'ht'],
};

const findValueByKey = (row: any, keywords: string[]): any => {
  const rowKeys = Object.keys(row);
  
  for (const key of rowKeys) {
    const cleanKey = key.trim().toLowerCase();
    for (const keyword of keywords) {
      if (cleanKey === keyword.toLowerCase()) {
        return row[key];
      }
    }
  }
  
  return undefined;
};

// --- Geometry Helpers ---

const intersect = (a: PlacedItem, b: PlacedItem): boolean => {
  return (
    a.position.x < b.position.x + b.dimensions.width &&
    a.position.x + a.dimensions.width > b.position.x &&
    a.position.y < b.position.y + b.dimensions.length &&
    a.position.y + a.dimensions.length > b.position.y &&
    a.position.z < b.position.z + b.dimensions.height &&
    a.position.z + a.dimensions.height > b.position.z
  );
};

const intersectHorizontal = (a: PlacedItem, b: PlacedItem): boolean => {
  return (
    a.position.x < b.position.x + b.dimensions.width &&
    a.position.x + a.dimensions.width > b.position.x &&
    a.position.y < b.position.y + b.dimensions.length &&
    a.position.y + a.dimensions.length > b.position.y
  );
};

const isSupported = (item: PlacedItem, others: PlacedItem[]): boolean => {
  if (item.position.z <= 0.001) return true; // On floor

  const supportingItems = others.filter(other => 
    Math.abs((other.position.z + other.dimensions.height) - item.position.z) < 0.01 &&
    intersectHorizontal(item, other)
  );

  let supportedArea = 0;
  const itemArea = item.dimensions.width * item.dimensions.length;

  supportingItems.forEach(support => {
    const overlapX = Math.min(item.position.x + item.dimensions.width, support.position.x + support.dimensions.width) - Math.max(item.position.x, support.position.x);
    const overlapY = Math.min(item.position.y + item.dimensions.length, support.position.y + support.dimensions.length) - Math.max(item.position.y, support.position.y);
    if (overlapX > 0 && overlapY > 0) {
      supportedArea += overlapX * overlapY;
    }
  });
  
  // Require at least 60% support to be considered stable (reduced from 70% to allow better bridging)
  return supportedArea >= (itemArea * 0.6);
};

// --- Scoring Helper for Best Fit ---

// Calculates how much surface area of 'item' touches 'others' or the truck walls.
// High contact score = tighter packing = fewer gaps.
const calculateContactScore = (item: PlacedItem, others: PlacedItem[], truckDims: Dimensions): number => {
  let score = 0;
  const epsilon = 0.001;

  // 1. Contact with Truck Walls (Incentivize filling corners/edges)
  if (item.position.x < epsilon) score += (item.dimensions.length * item.dimensions.height); // Left Wall
  if (Math.abs((item.position.x + item.dimensions.width) - truckDims.width) < epsilon) score += (item.dimensions.length * item.dimensions.height); // Right Wall
  if (item.position.y < epsilon) score += (item.dimensions.width * item.dimensions.height); // Front Wall (Cabin)
  // We don't score Back Wall heavily as we want to pack front-to-back
  if (item.position.z < epsilon) score += (item.dimensions.width * item.dimensions.length); // Floor

  // 2. Contact with Other Items
  others.forEach(other => {
    // Check Left/Right contact
    if (
      Math.abs(item.position.x - (other.position.x + other.dimensions.width)) < epsilon ||
      Math.abs((item.position.x + item.dimensions.width) - other.position.x) < epsilon
    ) {
        // Calculate overlapping YZ area
        const overlapY = Math.min(item.position.y + item.dimensions.length, other.position.y + other.dimensions.length) - Math.max(item.position.y, other.position.y);
        const overlapZ = Math.min(item.position.z + item.dimensions.height, other.position.z + other.dimensions.height) - Math.max(item.position.z, other.position.z);
        if (overlapY > 0 && overlapZ > 0) score += (overlapY * overlapZ);
    }

    // Check Front/Back contact
    if (
      Math.abs(item.position.y - (other.position.y + other.dimensions.length)) < epsilon ||
      Math.abs((item.position.y + item.dimensions.length) - other.position.y) < epsilon
    ) {
        // Calculate overlapping XZ area
        const overlapX = Math.min(item.position.x + item.dimensions.width, other.position.x + other.dimensions.width) - Math.max(item.position.x, other.position.x);
        const overlapZ = Math.min(item.position.z + item.dimensions.height, other.position.z + other.dimensions.height) - Math.max(item.position.z, other.position.z);
        if (overlapX > 0 && overlapZ > 0) score += (overlapX * overlapZ);
    }

    // Check Top/Bottom contact (Stacking)
    if (
      Math.abs(item.position.z - (other.position.z + other.dimensions.height)) < epsilon ||
      Math.abs((item.position.z + item.dimensions.height) - other.position.z) < epsilon
    ) {
         // Calculate overlapping XY area
         const overlapX = Math.min(item.position.x + item.dimensions.width, other.position.x + other.dimensions.width) - Math.max(item.position.x, other.position.x);
         const overlapY = Math.min(item.position.y + item.dimensions.length, other.position.y + other.dimensions.length) - Math.max(item.position.y, other.position.y);
         if (overlapX > 0 && overlapY > 0) score += (overlapX * overlapY);
    }
  });

  return score;
};

// --- Main Algorithm ---

export const optimizeLoad = (
  rawItems: any[], 
  mode: AlgorithmMode,
  dimUnit: DimensionUnit = DimensionUnit.M,
  weightUnit: WeightUnit = WeightUnit.KG
): PackingResult => {
  
  const trucks: Truck[] = [];
  const oogItems: Item[] = [];
  const unpackedItems: Item[] = [];
  let allItems: Item[] = [];
  let colorIndex = 0;

  console.log('🔧 Starting packing optimization...');
  console.log('📊 Input items:', rawItems.length);
  
  // 1. Data Normalization
  rawItems.forEach((row, index) => {
    const rawQty = findValueByKey(row, COLUMN_KEYWORDS.quantity);
    const rawWeight = findValueByKey(row, COLUMN_KEYWORDS.weight);
    const rawLength = findValueByKey(row, COLUMN_KEYWORDS.length);
    const rawWidth = findValueByKey(row, COLUMN_KEYWORDS.width);
    const rawHeight = findValueByKey(row, COLUMN_KEYWORDS.height);
    const rawName = findValueByKey(row, COLUMN_KEYWORDS.item);

    const qty = parseInt(rawQty || 1);
    let w = parseFloat(rawWeight || 0);
    let l = parseFloat(rawLength || 0);
    let wid = parseFloat(rawWidth || 0);
    let h = parseFloat(rawHeight || 0);
    const name = rawName || `Item ${index + 1}`;

    if (weightUnit === WeightUnit.TON) w = w * 1000;
    if (dimUnit === DimensionUnit.CM) { l /= 100; wid /= 100; h /= 100; }
    else if (dimUnit === DimensionUnit.MM) { l /= 1000; wid /= 1000; h /= 1000; }

    if (w <= 0 || l <= 0 || wid <= 0 || h <= 0) {
      console.warn(`⚠️ Skipping "${name}" - missing or invalid dimensions/weight`);
      return;
    }

    const isOOG = 
      w > TRUCK_LIMITS.MAX_WEIGHT ||
      l > TRUCK_DIMENSIONS.length ||
      wid > TRUCK_DIMENSIONS.width ||
      h > TRUCK_DIMENSIONS.height;
    
    if (isOOG) {
      console.log(`⚠️ OOG Item: "${name}" - Weight: ${w}kg, Dims: ${l}x${wid}x${h}m`);
      console.log(`   Limits - Weight: ${TRUCK_LIMITS.MAX_WEIGHT}kg, Dims: ${TRUCK_DIMENSIONS.length}x${TRUCK_DIMENSIONS.width}x${TRUCK_DIMENSIONS.height}m`);
    }

    for (let i = 0; i < qty; i++) {
      const item: Item = {
        id: `${name}-${i}-${Math.random().toString(36).substr(2, 9)}`,
        name,
        quantity: 1,
        weight: w,
        dimensions: { length: l, width: wid, height: h },
        volume: l * wid * h,
        isOOG,
        color: ITEM_COLORS[colorIndex % ITEM_COLORS.length]
      };

      if (isOOG) oogItems.push(item);
      else allItems.push(item);
    }
    colorIndex++;
  });

  console.log(`✅ Parsed ${allItems.length} valid items (${oogItems.length} OOG)`);
  
  if (allItems.length === 0 && oogItems.length === 0) {
    throw new Error('No valid items found. Please check your Excel file has the columns: Description, Qty, L, W, H, WEIGHT');
  }

  // 2. Sorting
  // We keep heavy items first for stability, but rely on "Best Fit" to fill gaps with smaller items later in the queue.
  allItems.sort((a, b) => {
    if (b.weight !== a.weight) return b.weight - a.weight;
    return b.volume - a.volume;
  });

  // 3. Packing Helper
  const createNewTruck = (id: number): Truck => ({
    id,
    items: [],
    totalWeight: 0,
    currentVolume: 0,
    maxWeight: TRUCK_LIMITS.MAX_WEIGHT,
    maxVolume: TRUCK_LIMITS.MAX_VOLUME,
    dimensions: { ...TRUCK_DIMENSIONS }
  });

  const packItemIntoTruck = (item: Item, truck: Truck): boolean => {
    if (truck.totalWeight + item.weight > truck.maxWeight) return false;
    if (truck.currentVolume + item.volume > truck.maxVolume) return false;

    // Generate Candidate Points
    // We create points around every existing item to find "nooks"
    const candidatePoints: {x: number, y: number, z: number}[] = [{ x: 0, y: 0, z: 0 }];
    
    truck.items.forEach(p => {
      // Standard corners
      candidatePoints.push({ x: p.position.x + p.dimensions.width, y: p.position.y, z: p.position.z });
      candidatePoints.push({ x: p.position.x, y: p.position.y + p.dimensions.length, z: p.position.z });
      if (mode === AlgorithmMode.STACKABLE) {
        candidatePoints.push({ x: p.position.x, y: p.position.y, z: p.position.z + p.dimensions.height });
      }
      
      // Additional points for gap filling (inverse corners)
      // If item creates a ledge, we want to start exactly at that ledge
      candidatePoints.push({ x: p.position.x + p.dimensions.width, y: p.position.y + p.dimensions.length, z: p.position.z }); 
    });

    // Remove duplicates and sort to optimize loop, though 'Best Fit' logic handles selection
    // Unique points simple check (string key)
    const uniquePoints = Array.from(new Set(candidatePoints.map(p => JSON.stringify(p)))).map(s => JSON.parse(s));

    let bestMove: PlacedItem | null = null;
    let maxScore = -Infinity;

    // Iterate ALL points to find the BEST fit, not just the first fit
    for (const point of uniquePoints) {
      const orientations = [
        { dim: item.dimensions, rotated: false },
        { dim: { ...item.dimensions, width: item.dimensions.length, length: item.dimensions.width }, rotated: true }
      ];

      for (const orient of orientations) {
        const { dim, rotated } = orient;

        // 1. Boundaries
        if (point.x + dim.width > truck.dimensions.width) continue;
        if (point.y + dim.length > truck.dimensions.length) continue;
        if (point.z + dim.height > truck.dimensions.height) continue;

        const candidate: PlacedItem = {
          ...item,
          dimensions: dim,
          position: point,
          rotation: rotated
        };

        // 2. Collision
        let collides = false;
        for (const existing of truck.items) {
          if (intersect(candidate, existing)) {
            collides = true;
            break;
          }
        }
        if (collides) continue;

        // 3. Stacking & Support
        if (point.z > 0.001) {
          if (mode === AlgorithmMode.NON_STACKABLE) continue;
          if (!isSupported(candidate, truck.items)) continue;

          // Heavy on light check
          const itemsBelow = truck.items.filter(existing => 
             Math.abs((existing.position.z + existing.dimensions.height) - point.z) < 0.01 &&
             intersectHorizontal(candidate, existing)
          );
          
          let heavyOnLightViolation = false;
          for (const below of itemsBelow) {
             // Allow heavier items if they are within 10% weight difference (tolerance)
             if (candidate.weight > below.weight * 1.1) {
               heavyOnLightViolation = true;
               break;
             }
          }
          if (heavyOnLightViolation) continue;
        }

        // --- SCORING STRATEGY (The "Tetris" Logic) ---
        // We want to maximize contact with other items (fill gaps) 
        // while keeping Z low (gravity) and Y low (fill cabin).
        
        const contactScore = calculateContactScore(candidate, truck.items, truck.dimensions);
        
        // Weighting factors:
        // Z Penalty: Heavy penalty for being high up. We want to fill the floor first.
        // Contact Bonus: High bonus for touching things.
        // Y Penalty: Penalty for being far from cabin.
        // X Penalty: Slight penalty to prioritize one side if all else equal.

        const zPenalty = point.z * 10000; 
        const yPenalty = point.y * 100;
        const xPenalty = point.x * 10;
        
        // Final Score formula
        // We prioritize Z (layering) above all.
        // Then we prioritize compactness (Contact + Front packing).
        const currentScore = (contactScore * 50) - zPenalty - yPenalty - xPenalty;

        if (currentScore > maxScore) {
          maxScore = currentScore;
          bestMove = candidate;
        }
      }
    }

    if (bestMove) {
      truck.items.push(bestMove);
      truck.totalWeight += item.weight;
      truck.currentVolume += item.volume;
      return true;
    }

    return false;
  };

  // 4. Execution
  let currentTruck = createNewTruck(1);
  trucks.push(currentTruck);

  for (const item of allItems) {
    let placed = false;
    
    // Try to fit in existing trucks using Best Fit
    for (const truck of trucks) {
      if (packItemIntoTruck(item, truck)) {
        placed = true;
        break;
      }
    }

    if (!placed) {
      const newTruck = createNewTruck(trucks.length + 1);
      if (packItemIntoTruck(item, newTruck)) {
        trucks.push(newTruck);
      } else {
        unpackedItems.push(item);
      }
    }
  }

  return { trucks, oogItems, unpackedItems };
};
