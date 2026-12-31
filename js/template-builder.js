let templateBuilder = {};

class TemplateBuilder {
    build(templateName, value, target, callback) {
        return axios.get(`./templates/${templateName}.html`)
            .then(response => {
                const template = response.data;
                const html = Mustache.render(template, value);
                const container = document.getElementById(target);

                if (container) {
                    container.innerHTML = html;
                }

                if (callback) callback();
            })
            .catch(error => {
                console.error(`Failed to build template "${templateName}":`, error);
            });
    }

    clear(target) {
        const container = document.getElementById(target);
        if (container) {
            container.innerHTML = "";
        }
    }

    append(templateName, value, target) {
        return axios.get(`./templates/${templateName}.html`)
            .then(response => {
                const template = response.data;
                const html = Mustache.render(template, value);

                const element = this.createElementFromHTML(html);
                const parent = document.getElementById(target);

                if (!parent || !element) return;

                parent.appendChild(element);

                if (target === "errors") {
                    setTimeout(() => {
                        if (element.isConnected) {
                            element.remove();
                        }
                    }, 3000);
                }
            })
            .catch(error => {
                console.error(`Failed to append template "${templateName}":`, error);
            });
    }

    createElementFromHTML(htmlString) {
        const div = document.createElement('div');
        div.innerHTML = htmlString.trim();
        return div.firstElementChild;
    }
}

templateBuilder = new TemplateBuilder();