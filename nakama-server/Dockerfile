FROM heroiclabs/nakama:3.19.0

COPY modules/ /nakama/data/modules/

# Create initialization script
RUN echo '#!/bin/bash\nset -e\necho "Running database migrations..."\n/nakama/nakama migrate up --database.address="${NAKAMA_DATABASE_URL}"\necho "Migrations completed, starting Nakama..."\nexec /nakama/nakama --config /nakama/data/nakama.yml' > /nakama/init.sh && chmod +x /nakama/init.sh

ENTRYPOINT ["/nakama/init.sh"]
