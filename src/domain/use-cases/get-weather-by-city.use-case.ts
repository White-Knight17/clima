import { IWeatherRepository } from '../repositories/weather.repository';
import { Weather } from '../models/weather.model';

export class GetWeatherByCityUseCase {
  constructor(private readonly repository: IWeatherRepository) {}

  async execute(city: string): Promise<Weather> {
    return this.repository.getCurrentWeather(city);
  }
}
