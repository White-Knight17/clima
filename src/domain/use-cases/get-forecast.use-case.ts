import { IWeatherRepository } from '../repositories/weather.repository';
import { Forecast } from '../models/forecast.model';

export class GetForecastUseCase {
  constructor(private readonly repository: IWeatherRepository) {}

  async execute(city: string): Promise<Forecast[]> {
    return this.repository.getForecast(city);
  }
}
