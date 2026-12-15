import ServiceFactory from '../factories/ServiceFactory.js';

let services = null;

export default function ServiceLoader() {
    if (!services) {
        services = ServiceFactory();
    }

    return services;
}
