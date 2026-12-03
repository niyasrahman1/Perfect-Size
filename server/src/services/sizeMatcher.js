export const measurementsByCategory = {
  shirt: ["chest"],
  top: ["chest"],
  jeans: ["waist", "hip"],
};

export function chartCategoryFor(category, gender) {
  return category === "shirt" && gender === "women" ? "top" : category;
}

function getRange(size, measurement) {
  return {
    min: size[`${measurement}Min`],
    max: size[`${measurement}Max`],
  };
}

function contains(value, range) {
  return value >= range.min && value < range.max;
}

function normalizedDistance(value, range) {
  const width = range.max - range.min;
  if (value < range.min) return (range.min - value) / width;
  if (value >= range.max) return (value - range.max) / width;
  return 0;
}

function closestSizeIndex(sizes, measurement, value) {
  return sizes
    .map((size, index) => ({
      index,
      distance: normalizedDistance(value, getRange(size, measurement)),
    }))
    .sort((left, right) => left.distance - right.distance || right.index - left.index)[0]
    .index;
}

function findBetweenSizes(sizes, measurement, value) {
  for (let index = 0; index < sizes.length - 1; index += 1) {
    const currentRange = getRange(sizes[index], measurement);
    const nextRange = getRange(sizes[index + 1], measurement);
    if (value >= currentRange.max && value < nextRange.min) {
      return [index, index + 1];
    }
  }
  return [];
}

export function matchSize(profileMeasurements, sizes, category) {
  const requiredMeasurements = measurementsByCategory[category];
  if (!requiredMeasurements || sizes.length === 0) {
    throw new Error("A supported category and at least one size are required");
  }

  const exactSize = sizes.find((size) =>
    requiredMeasurements.every((measurement) =>
      contains(profileMeasurements[measurement], getRange(size, measurement)),
    ),
  );
  if (exactSize) {
    return {
      recommendedSize: exactSize.sizeLabel,
      fit: "exact",
      fitNote: "Your measurements fit within this size’s listed ranges.",
    };
  }

  const closestIndexes = [];
  for (const measurement of requiredMeasurements) {
    const value = profileMeasurements[measurement];
    closestIndexes.push(closestSizeIndex(sizes, measurement, value));
    closestIndexes.push(...findBetweenSizes(sizes, measurement, value));
  }
  const smallestIndex = Math.min(...closestIndexes);
  const largestIndex = Math.max(...closestIndexes);
  const recommendedSize = sizes[largestIndex].sizeLabel;
  const outsideChart = requiredMeasurements.some((measurement) => {
    const ranges = sizes.map((size) => getRange(size, measurement));
    const min = Math.min(...ranges.map((range) => range.min));
    const max = Math.max(...ranges.map((range) => range.max));
    const value = profileMeasurements[measurement];
    return value < min || value >= max;
  });

  if (outsideChart) {
    return {
      recommendedSize,
      fit: "outside",
      fitNote: "Your measurements fall outside this chart. Verify them before ordering.",
    };
  }
  if (largestIndex - smallestIndex === 1) {
    return {
      recommendedSize,
      fit: "between",
      fitNote: `Your measurements fall between ${sizes[smallestIndex].sizeLabel} and ${recommendedSize}; we suggest sizing up for comfort.`,
    };
  }
  if (largestIndex !== smallestIndex) {
    return {
      recommendedSize,
      fit: "split",
      fitNote: `Your measurements span multiple sizes; we suggest ${recommendedSize} to accommodate the larger measurement.`,
    };
  }
  return {
    recommendedSize,
    fit: "closest",
    fitNote: `The closest listed size is ${recommendedSize}, but one or more measurements fall outside its range.`,
  };
}
