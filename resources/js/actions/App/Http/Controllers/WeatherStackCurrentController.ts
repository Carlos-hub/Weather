import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
const WeatherStackCurrentController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: WeatherStackCurrentController.url(options),
    method: 'get',
})

WeatherStackCurrentController.definition = {
    methods: ["get","head"],
    url: '/servicos/clima',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
WeatherStackCurrentController.url = (options?: RouteQueryOptions) => {
    return WeatherStackCurrentController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
WeatherStackCurrentController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: WeatherStackCurrentController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
WeatherStackCurrentController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: WeatherStackCurrentController.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
const WeatherStackCurrentControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: WeatherStackCurrentController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
WeatherStackCurrentControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: WeatherStackCurrentController.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
WeatherStackCurrentControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: WeatherStackCurrentController.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

WeatherStackCurrentController.form = WeatherStackCurrentControllerForm

export default WeatherStackCurrentController