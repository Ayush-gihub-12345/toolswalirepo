// Settings for components that serve more than one tool (unit converters, image shapes, ...).
export const CONFIGS = {
 "length-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "m",
     "label": "Meters",
     "factor": 1
    },
    {
     "key": "km",
     "label": "Kilometers",
     "factor": 1000
    },
    {
     "key": "cm",
     "label": "Centimeters",
     "factor": 0.01
    },
    {
     "key": "mm",
     "label": "Millimeters",
     "factor": 0.001
    },
    {
     "key": "mile",
     "label": "Miles",
     "factor": 1609.344
    },
    {
     "key": "yard",
     "label": "Yards",
     "factor": 0.9144
    },
    {
     "key": "foot",
     "label": "Feet",
     "factor": 0.3048
    },
    {
     "key": "inch",
     "label": "Inches",
     "factor": 0.0254
    }
   ],
   "defaultUnit": "m",
   "sampleValue": "5"
  }
 },
 "weight-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "kg",
     "label": "Kilograms",
     "factor": 1
    },
    {
     "key": "g",
     "label": "Grams",
     "factor": 0.001
    },
    {
     "key": "mg",
     "label": "Milligrams",
     "factor": 0.000001
    },
    {
     "key": "ton",
     "label": "Metric Tons",
     "factor": 1000
    },
    {
     "key": "lb",
     "label": "Pounds",
     "factor": 0.45359237
    },
    {
     "key": "oz",
     "label": "Ounces",
     "factor": 0.028349523125
    },
    {
     "key": "stone",
     "label": "Stone",
     "factor": 6.35029318
    }
   ],
   "defaultUnit": "kg",
   "sampleValue": "70"
  }
 },
 "volume-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "L",
     "label": "Liters",
     "factor": 1
    },
    {
     "key": "mL",
     "label": "Milliliters",
     "factor": 0.001
    },
    {
     "key": "m3",
     "label": "Cubic Meters",
     "factor": 1000
    },
    {
     "key": "gallon",
     "label": "Gallons (US)",
     "factor": 3.785411784
    },
    {
     "key": "quart",
     "label": "Quarts",
     "factor": 0.946352946
    },
    {
     "key": "pint",
     "label": "Pints",
     "factor": 0.473176473
    },
    {
     "key": "cup",
     "label": "Cups",
     "factor": 0.2365882365
    },
    {
     "key": "fl_oz",
     "label": "Fluid Ounces",
     "factor": 0.0295735296
    }
   ],
   "defaultUnit": "L",
   "sampleValue": "2"
  }
 },
 "speed-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "mps",
     "label": "Meters/Second",
     "factor": 1
    },
    {
     "key": "kmh",
     "label": "Kilometers/Hour",
     "factor": 0.277778
    },
    {
     "key": "mph",
     "label": "Miles/Hour",
     "factor": 0.44704
    },
    {
     "key": "knot",
     "label": "Knots",
     "factor": 0.514444
    },
    {
     "key": "ft_s",
     "label": "Feet/Second",
     "factor": 0.3048
    }
   ],
   "defaultUnit": "kmh",
   "sampleValue": "100"
  }
 },
 "area-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "sqm",
     "label": "Square Meters",
     "factor": 1
    },
    {
     "key": "sqkm",
     "label": "Square Kilometers",
     "factor": 1000000
    },
    {
     "key": "sqft",
     "label": "Square Feet",
     "factor": 0.09290304
    },
    {
     "key": "sqyd",
     "label": "Square Yards",
     "factor": 0.83612736
    },
    {
     "key": "acre",
     "label": "Acres",
     "factor": 4046.8564224
    },
    {
     "key": "hectare",
     "label": "Hectares",
     "factor": 10000
    },
    {
     "key": "sqmile",
     "label": "Square Miles",
     "factor": 2589988.110336
    }
   ],
   "defaultUnit": "sqm",
   "sampleValue": "1000"
  }
 },
 "time-duration-unit-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "sec",
     "label": "Seconds",
     "factor": 1
    },
    {
     "key": "min",
     "label": "Minutes",
     "factor": 60
    },
    {
     "key": "hour",
     "label": "Hours",
     "factor": 3600
    },
    {
     "key": "day",
     "label": "Days",
     "factor": 86400
    },
    {
     "key": "week",
     "label": "Weeks",
     "factor": 604800
    },
    {
     "key": "month",
     "label": "Months (30d)",
     "factor": 2592000
    },
    {
     "key": "year",
     "label": "Years (365d)",
     "factor": 31536000
    }
   ],
   "defaultUnit": "hour",
   "sampleValue": "2"
  }
 },
 "data-storage-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "bit",
     "label": "Bits",
     "factor": 0.125
    },
    {
     "key": "byte",
     "label": "Bytes",
     "factor": 1
    },
    {
     "key": "KB",
     "label": "Kilobytes",
     "factor": 1024
    },
    {
     "key": "MB",
     "label": "Megabytes",
     "factor": 1048576
    },
    {
     "key": "GB",
     "label": "Gigabytes",
     "factor": 1073741824
    },
    {
     "key": "TB",
     "label": "Terabytes",
     "factor": 1099511627776
    }
   ],
   "defaultUnit": "MB",
   "sampleValue": "500"
  }
 },
 "pressure-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "pa",
     "label": "Pascals",
     "factor": 1
    },
    {
     "key": "kpa",
     "label": "Kilopascals",
     "factor": 1000
    },
    {
     "key": "bar",
     "label": "Bar",
     "factor": 100000
    },
    {
     "key": "psi",
     "label": "PSI",
     "factor": 6894.75729
    },
    {
     "key": "atm",
     "label": "Atmospheres",
     "factor": 101325
    },
    {
     "key": "torr",
     "label": "Torr",
     "factor": 133.322
    }
   ],
   "defaultUnit": "psi",
   "sampleValue": "32"
  }
 },
 "energy-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "joule",
     "label": "Joules",
     "factor": 1
    },
    {
     "key": "kj",
     "label": "Kilojoules",
     "factor": 1000
    },
    {
     "key": "calorie",
     "label": "Calories",
     "factor": 4.184
    },
    {
     "key": "kcal",
     "label": "Kilocalories",
     "factor": 4184
    },
    {
     "key": "kwh",
     "label": "Kilowatt-hours",
     "factor": 3600000
    },
    {
     "key": "btu",
     "label": "BTU",
     "factor": 1055.05585
    }
   ],
   "defaultUnit": "kcal",
   "sampleValue": "500"
  }
 },
 "power-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "watt",
     "label": "Watts",
     "factor": 1
    },
    {
     "key": "kw",
     "label": "Kilowatts",
     "factor": 1000
    },
    {
     "key": "hp",
     "label": "Horsepower",
     "factor": 745.699872
    },
    {
     "key": "btu_h",
     "label": "BTU/hour",
     "factor": 0.29307107
    }
   ],
   "defaultUnit": "hp",
   "sampleValue": "150"
  }
 },
 "angle-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "degree",
     "label": "Degrees",
     "factor": 1
    },
    {
     "key": "radian",
     "label": "Radians",
     "factor": 57.29577951
    },
    {
     "key": "gradian",
     "label": "Gradians",
     "factor": 0.9
    }
   ],
   "defaultUnit": "degree",
   "sampleValue": "180"
  }
 },
 "frequency-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "hz",
     "label": "Hertz",
     "factor": 1
    },
    {
     "key": "khz",
     "label": "Kilohertz",
     "factor": 1000
    },
    {
     "key": "mhz",
     "label": "Megahertz",
     "factor": 1000000
    },
    {
     "key": "ghz",
     "label": "Gigahertz",
     "factor": 1000000000
    }
   ],
   "defaultUnit": "ghz",
   "sampleValue": "2.4"
  }
 },
 "torque-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "nm",
     "label": "Newton-meters",
     "factor": 1
    },
    {
     "key": "ft_lb",
     "label": "Foot-pounds",
     "factor": 1.35581795
    },
    {
     "key": "in_lb",
     "label": "Inch-pounds",
     "factor": 0.112984829
    }
   ],
   "defaultUnit": "nm",
   "sampleValue": "100"
  }
 },
 "density-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "kgm3",
     "label": "kg/m³",
     "factor": 1
    },
    {
     "key": "gcm3",
     "label": "g/cm³",
     "factor": 1000
    },
    {
     "key": "lbft3",
     "label": "lb/ft³",
     "factor": 16.0184634
    }
   ],
   "defaultUnit": "gcm3",
   "sampleValue": "1"
  }
 },
 "force-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "newton",
     "label": "Newtons",
     "factor": 1
    },
    {
     "key": "lbf",
     "label": "Pound-force",
     "factor": 4.4482216153
    },
    {
     "key": "kgf",
     "label": "Kilogram-force",
     "factor": 9.80665
    },
    {
     "key": "dyne",
     "label": "Dynes",
     "factor": 0.00001
    }
   ],
   "defaultUnit": "newton",
   "sampleValue": "100"
  }
 },
 "data-transfer-rate-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "bps",
     "label": "bits/second",
     "factor": 1
    },
    {
     "key": "kbps",
     "label": "Kilobits/second",
     "factor": 1000
    },
    {
     "key": "mbps",
     "label": "Megabits/second",
     "factor": 1000000
    },
    {
     "key": "gbps",
     "label": "Gigabits/second",
     "factor": 1000000000
    },
    {
     "key": "Bps",
     "label": "Bytes/second",
     "factor": 8
    }
   ],
   "defaultUnit": "mbps",
   "sampleValue": "100"
  }
 },
 "angular-velocity-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "rads",
     "label": "Radians/second",
     "factor": 1
    },
    {
     "key": "rpm",
     "label": "RPM",
     "factor": 0.104719755
    },
    {
     "key": "degs",
     "label": "Degrees/second",
     "factor": 0.017453293
    }
   ],
   "defaultUnit": "rpm",
   "sampleValue": "3000"
  }
 },
 "flow-rate-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "lmin",
     "label": "Liters/minute",
     "factor": 1
    },
    {
     "key": "lhr",
     "label": "Liters/hour",
     "factor": 0.0166667
    },
    {
     "key": "galmin",
     "label": "Gallons/minute (US)",
     "factor": 3.785411784
    },
    {
     "key": "m3h",
     "label": "m³/hour",
     "factor": 16.6666667
    }
   ],
   "defaultUnit": "galmin",
   "sampleValue": "10"
  }
 },
 "metric-prefix-converter": {
  "converterConfig": {
   "units": [
    {
     "key": "nano",
     "label": "Nano (n)",
     "factor": 1e-9
    },
    {
     "key": "micro",
     "label": "Micro (µ)",
     "factor": 0.000001
    },
    {
     "key": "milli",
     "label": "Milli (m)",
     "factor": 0.001
    },
    {
     "key": "centi",
     "label": "Centi (c)",
     "factor": 0.01
    },
    {
     "key": "deci",
     "label": "Deci (d)",
     "factor": 0.1
    },
    {
     "key": "base",
     "label": "Base Unit",
     "factor": 1
    },
    {
     "key": "deca",
     "label": "Deca (da)",
     "factor": 10
    },
    {
     "key": "hecto",
     "label": "Hecto (h)",
     "factor": 100
    },
    {
     "key": "kilo",
     "label": "Kilo (k)",
     "factor": 1000
    },
    {
     "key": "mega",
     "label": "Mega (M)",
     "factor": 1000000
    },
    {
     "key": "giga",
     "label": "Giga (G)",
     "factor": 1000000000
    },
    {
     "key": "tera",
     "label": "Tera (T)",
     "factor": 1000000000000
    }
   ],
   "defaultUnit": "base",
   "sampleValue": "1"
  }
 },
 "png-to-jpg": {
  "config": {
   "to": "jpg",
   "from": "PNG",
   "accept": "image/png,image/*"
  }
 },
 "jpg-to-png": {
  "config": {
   "to": "png",
   "from": "JPG",
   "accept": "image/jpeg,image/*"
  }
 },
 "webp-to-png": {
  "config": {
   "to": "png",
   "from": "WebP",
   "accept": "image/webp,image/*"
  }
 },
 "compress-image-to-size": {
  "config": {
   "target": true
  }
 },
 "passport-photo-resizer": {
  "config": {
   "presets": [
    {
     "id": "p-35x45",
     "label": "Passport 35 x 45 mm (India, UK, EU, Australia, Japan)",
     "mmW": 35,
     "mmH": 45
    },
    {
     "id": "p-51x51",
     "label": "US passport and visa, 2 x 2 in",
     "mmW": 50.8,
     "mmH": 50.8
    },
    {
     "id": "p-50x70",
     "label": "Canada passport",
     "mmW": 50,
     "mmH": 70
    },
    {
     "id": "p-33x48",
     "label": "China visa",
     "mmW": 33,
     "mmH": 48
    },
    {
     "id": "p-25x35",
     "label": "ID or licence 25 x 35 mm",
     "mmW": 25,
     "mmH": 35
    }
   ],
   "mm": true,
   "presetLabel": "Photo size",
   "format": "jpg"
  }
 },
 "black-and-white-photo-converter": {
  "config": {
   "preset": "grayscale"
  }
 },
 "social-media-image-cropper": {
  "config": {
   "presets": [
    {
     "id": "ig-square",
     "label": "Instagram square post",
     "w": 1080,
     "h": 1080
    },
    {
     "id": "ig-portrait",
     "label": "Instagram portrait post",
     "w": 1080,
     "h": 1350
    },
    {
     "id": "ig-story",
     "label": "Instagram story or Reel, TikTok",
     "w": 1080,
     "h": 1920
    },
    {
     "id": "yt-thumb",
     "label": "YouTube thumbnail",
     "w": 1280,
     "h": 720
    },
    {
     "id": "yt-banner",
     "label": "YouTube channel banner",
     "w": 2560,
     "h": 1440
    },
    {
     "id": "fb-post",
     "label": "Facebook shared link or post",
     "w": 1200,
     "h": 630
    },
    {
     "id": "fb-cover",
     "label": "Facebook cover photo",
     "w": 820,
     "h": 312
    },
    {
     "id": "x-post",
     "label": "X (Twitter) post",
     "w": 1600,
     "h": 900
    },
    {
     "id": "x-header",
     "label": "X (Twitter) header",
     "w": 1500,
     "h": 500
    },
    {
     "id": "li-post",
     "label": "LinkedIn post",
     "w": 1200,
     "h": 627
    },
    {
     "id": "li-banner",
     "label": "LinkedIn banner",
     "w": 1584,
     "h": 396
    },
    {
     "id": "pin",
     "label": "Pinterest pin",
     "w": 1000,
     "h": 1500
    },
    {
     "id": "wa-dp",
     "label": "WhatsApp profile picture",
     "w": 500,
     "h": 500
    }
   ],
   "presetLabel": "Platform and format",
   "format": "jpg"
  }
 },
 "circle-crop-image": {
  "config": {
   "mode": "circle"
  }
 },
 "round-image-corners": {
  "config": {
   "mode": "rounded"
  }
 },
 "add-border-to-image": {
  "config": {
   "mode": "border"
  }
 },
 "make-image-square": {
  "config": {
   "mode": "square"
  }
 },
 "add-background-to-transparent-image": {
  "config": {
   "mode": "background"
  }
 }
};
