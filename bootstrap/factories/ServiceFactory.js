import UserService from '../../app/Services/UserService.js';
import AddressService from '../../app/Services/AddressService.js';
import CourseService from '../../app/Services/CourseService.js';

export default function ServiceFactory() {
    return Object.freeze({
        users: UserService,
        addresses: AddressService,
        courses: CourseService
    });
}
