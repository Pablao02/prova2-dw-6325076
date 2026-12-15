const handle = async ({ id, name, description, deleted = false }) => {
    const baseUrl = process.env.ELASTICSEARCH_URL || 'http://elasticsearch-container:9200';
    const url = `${baseUrl}/courses/_doc/${id}`;

    const response = deleted
        ? await fetch(url, { method: 'DELETE' })
        : await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, name, description })
        });

    if (deleted && response.status === 404) return { deleted: true };
    if (!response.ok) {
        throw new Error(`Elasticsearch respondeu HTTP ${response.status}`);
    }

    return response.json();
};

export default { handle };
