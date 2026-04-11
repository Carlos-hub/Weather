import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import consultas from './consultas'
/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
export const viacep = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viacep.url(args, options),
    method: 'get',
})

viacep.definition = {
    methods: ["get","head"],
    url: '/servicos/viacep/{cep}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
viacep.url = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { cep: args }
    }

    if (Array.isArray(args)) {
        args = {
            cep: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        cep: args.cep,
    }

    return viacep.definition.url
            .replace('{cep}', parsedArgs.cep.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
viacep.get = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viacep.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
viacep.head = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: viacep.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
const viacepForm = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: viacep.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
viacepForm.get = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: viacep.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
viacepForm.head = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: viacep.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

viacep.form = viacepForm

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
export const clima = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: clima.url(options),
    method: 'get',
})

clima.definition = {
    methods: ["get","head"],
    url: '/servicos/clima',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
clima.url = (options?: RouteQueryOptions) => {
    return clima.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
clima.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: clima.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
clima.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: clima.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
const climaForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: clima.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
climaForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: clima.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\WeatherStackCurrentController::__invoke
* @see app/Http/Controllers/WeatherStackCurrentController.php:16
* @route '/servicos/clima'
*/
climaForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: clima.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

clima.form = climaForm

const servicos = {
    consultas: Object.assign(consultas, consultas),
    viacep: Object.assign(viacep, viacep),
    clima: Object.assign(clima, clima),
}

export default servicos