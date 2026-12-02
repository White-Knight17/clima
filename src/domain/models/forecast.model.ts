export interface Forecast {
  date: string;
  dayName: string;
  highTemp: number;
  lowTemp: number;
  conditionCode: number;
  description: string;
  icon: string;
  /** Highest probability of precipitation of the day, as a percentage. */
  precipitationChancePct: number;
}
