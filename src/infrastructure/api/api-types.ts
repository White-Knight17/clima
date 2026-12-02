export interface OpenWeatherCurrentResponse {
  name: string;
  coord?: {
    lat: number;
    lon: number;
  };
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure?: number;
  };
  clouds?: {
    all: number;
  };
  visibility?: number;
  weather: Array<{
    id: number;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
    deg: number;
  };
  rain?: {
    '1h'?: number;
  };
  snow?: {
    '1h'?: number;
  };
  dt: number;
}

export interface OpenWeatherForecastItem {
  dt: number;
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  weather: Array<{
    id: number;
    description: string;
    icon: string;
  }>;
  dt_txt: string;
  pop?: number;
}

export interface OpenWeatherForecastResponse {
  list: OpenWeatherForecastItem[];
}

export interface OpenWeatherGeoResponse {
  name: string;
  lat: number;
  lon: number;
  country: string;
}
