export interface GarlandData {
  pattern: string;
  colors: string[];
  density: number;
}

export interface SnowflakeDesign {
  id: string;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

export function generateGarlandData(): GarlandData {
  const patterns = ['wavy', 'straight', 'zigzag'];
  const colorSchemes = [
    ['#ff0000', '#00ff00'],
    ['#ffd700', '#ff4500'],
    ['#4169e1', '#ffffff'],
  ];
  
  return {
    pattern: patterns[Math.floor(Math.random() * patterns.length)],
    colors: colorSchemes[Math.floor(Math.random() * colorSchemes.length)],
    density: Math.random() * 0.5 + 0.5, // 0.5 to 1.0
  };
}

export function generateSnowflakeDesigns(count: number = 50): SnowflakeDesign[] {
  const snowflakes: SnowflakeDesign[] = [];
  
  for (let i = 0; i < count; i++) {
    snowflakes.push({
      id: `snowflake-${i}`,
      size: Math.random() * 20 + 10, // 10-30px
      opacity: Math.random() * 0.6 + 0.4, // 0.4-1.0
      duration: Math.random() * 10 + 10, // 10-20s
      delay: Math.random() * 5, // 0-5s
    });
  }
  
  return snowflakes;
}
