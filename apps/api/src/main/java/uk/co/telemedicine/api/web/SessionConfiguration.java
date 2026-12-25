package uk.co.telemedicine.api.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.MethodParameter;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import uk.co.telemedicine.api.identity.SessionVerifier;
import uk.co.telemedicine.api.identity.SignedInSession;

/**
 * Requires a verified session for everything under /api, and hands it to controllers.
 *
 * <p>A controller asks for a {@code ClinicSession} or a {@code PatientSession} as a parameter. Someone
 * signed in the other way is refused.
 */
@Configuration
class SessionConfiguration implements WebMvcConfigurer {
    private static final String SESSION = SignedInSession.class.getName();
    private static final String BEARER = "Bearer ";

    private final ObjectProvider<SessionVerifier> verifier;

    SessionConfiguration(ObjectProvider<SessionVerifier> verifier) {
        this.verifier = verifier;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
                request.setAttribute(SESSION, verify(request.getHeader(HttpHeaders.AUTHORIZATION)));
                response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store");
                return true;
            }
        }).addPathPatterns("/api/**");
    }

    private SignedInSession verify(String header) {
        // With no sign-in provider there is no verifier, and nobody gets in.
        return Optional.ofNullable(verifier.getIfAvailable())
                .filter(v -> header != null && header.startsWith(BEARER))
                .flatMap(v -> v.verify(header.substring(BEARER.length())))
                .orElseThrow(ProblemException::notSignedIn);
    }

    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(new HandlerMethodArgumentResolver() {
            @Override
            public boolean supportsParameter(MethodParameter parameter) {
                return SignedInSession.class.isAssignableFrom(parameter.getParameterType());
            }

            @Override
            public Object resolveArgument(MethodParameter parameter, ModelAndViewContainer container,
                    NativeWebRequest request, WebDataBinderFactory binders) {
                var session = request.getAttribute(SESSION, RequestAttributes.SCOPE_REQUEST);
                if (session == null) {
                    throw ProblemException.notSignedIn();
                }
                if (!parameter.getParameterType().isInstance(session)) {
                    throw ProblemException.notAllowed();
                }
                return session;
            }
        });
    }
}
