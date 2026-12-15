import { publish, queues } from '../Queues/Queue.js';

const dispatchMessage = async ({ userId, room, content }) => {
    await publish(queues.messages, { userId, room, content });
};

const dispatchCourseSync = async (course) => {
    await publish(queues.elastic, {
        id: course.id,
        name: course.name,
        description: course.description,
        deleted: Boolean(course.deleted)
    });
};

export default { dispatchMessage, dispatchCourseSync };
