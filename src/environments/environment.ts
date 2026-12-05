/**
 * Backend connection configuration.
 *
 * The Spring Boot API (DS1) runs on http://localhost:8081.
 *
 * `apiBaseUrl` is an empty string, so every request stays same-origin
 * (http://localhost:4200/api/...) and is forwarded to the backend by the
 * dev-server proxy defined in proxy.conf.json (wired in angular.json).
 * This avoids any CORS configuration on the backend.
 *
 * If you prefer to call the backend directly, set it to
 * 'http://localhost:8081' and add @CrossOrigin("http://localhost:4200")
 * to the Spring Boot controllers.
 */
export const environment = {
  production: false,
  apiBaseUrl: '',
};
