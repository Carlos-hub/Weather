import ServicosConsultasController from './ServicosConsultasController'
import StoreServiceLookupController from './StoreServiceLookupController'
import ViaCepLookupController from './ViaCepLookupController'
import WeatherStackCurrentController from './WeatherStackCurrentController'

const Controllers = {
    ServicosConsultasController: Object.assign(ServicosConsultasController, ServicosConsultasController),
    StoreServiceLookupController: Object.assign(StoreServiceLookupController, StoreServiceLookupController),
    ViaCepLookupController: Object.assign(ViaCepLookupController, ViaCepLookupController),
    WeatherStackCurrentController: Object.assign(WeatherStackCurrentController, WeatherStackCurrentController),
}

export default Controllers