FROM php:8.2-apache

# PHP 8.2 + Apache als simples Backend-Image (für Dev/Uni-Projekt völlig ok).
# Hinweis: Für Prod würde ich das noch härter absichern (php.ini, readonly fs, logging, etc.).

# PHP Extensions installieren
RUN docker-php-ext-install mysqli pdo pdo_mysql

# Apache Module aktivieren
RUN a2enmod rewrite headers

# PHP-Konfiguration (Dev-friendly; Errors bitte eher über Logs debuggen)
RUN echo "display_errors = On" >> /usr/local/etc/php/php.ini-development && \
    echo "error_reporting = E_ALL" >> /usr/local/etc/php/php.ini-development

# Arbeitsverzeichnis
WORKDIR /var/www/html

# Dateien kopieren
COPY . /var/www/html/

# Berechtigungen setzen
RUN chown -R www-data:www-data /var/www/html && \
    chmod -R 755 /var/www/html

# Apache Document Root
ENV APACHE_DOCUMENT_ROOT /var/www/html

# Port
EXPOSE 80

CMD ["apache2-foreground"]
