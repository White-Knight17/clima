import { IWeatherRepository } from '../repositories/weather.repository';
import { Forecast } from '../models/forecast.model';

export class GetForecastByCoordinatesUseCase {
  constructor(private readonly repository: IWeatherRepository) {}

  async execute(lat: number, lon: number): Promise<Forecast[]> {
    return this.repository.getForecastByCoordinates(lat, lon);
  }
}
