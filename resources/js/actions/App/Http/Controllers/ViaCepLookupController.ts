import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
const ViaCepLookupController = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ViaCepLookupController.url(args, options),
    method: 'get',
})

ViaCepLookupController.definition = {
    methods: ["get","head"],
    url: '/servicos/viacep/{cep}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
ViaCepLookupController.url = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return ViaCepLookupController.definition.url
            .replace('{cep}', parsedArgs.cep.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
ViaCepLookupController.get = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ViaCepLookupController.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
ViaCepLookupController.head = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ViaCepLookupController.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
const ViaCepLookupControllerForm = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: ViaCepLookupController.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
ViaCepLookupControllerForm.get = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: ViaCepLookupController.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ViaCepLookupController::__invoke
* @see app/Http/Controllers/ViaCepLookupController.php:18
* @route '/servicos/viacep/{cep}'
*/
ViaCepLookupControllerForm.head = (args: { cep: string | number } | [cep: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: ViaCepLookupController.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

ViaCepLookupController.form = ViaCepLookupControllerForm

export default ViaCepLookupController