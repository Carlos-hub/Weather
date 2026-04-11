import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StoreServiceLookupController::__invoke
* @see app/Http/Controllers/StoreServiceLookupController.php:13
* @route '/servicos/consultas'
*/
const StoreServiceLookupController = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StoreServiceLookupController.url(options),
    method: 'post',
})

StoreServiceLookupController.definition = {
    methods: ["post"],
    url: '/servicos/consultas',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StoreServiceLookupController::__invoke
* @see app/Http/Controllers/StoreServiceLookupController.php:13
* @route '/servicos/consultas'
*/
StoreServiceLookupController.url = (options?: RouteQueryOptions) => {
    return StoreServiceLookupController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StoreServiceLookupController::__invoke
* @see app/Http/Controllers/StoreServiceLookupController.php:13
* @route '/servicos/consultas'
*/
StoreServiceLookupController.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: StoreServiceLookupController.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StoreServiceLookupController::__invoke
* @see app/Http/Controllers/StoreServiceLookupController.php:13
* @route '/servicos/consultas'
*/
const StoreServiceLookupControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: StoreServiceLookupController.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StoreServiceLookupController::__invoke
* @see app/Http/Controllers/StoreServiceLookupController.php:13
* @route '/servicos/consultas'
*/
StoreServiceLookupControllerForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: StoreServiceLookupController.url(options),
    method: 'post',
})

StoreServiceLookupController.form = StoreServiceLookupControllerForm

export default StoreServiceLookupController