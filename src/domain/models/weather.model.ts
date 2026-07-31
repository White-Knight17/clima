export interface Weather {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  description: string;
  conditionCode: number;
  windSpeed: number;
  windDirection: number;
  precipitation: number;
  icon: string;
  isNight: boolean;
}
