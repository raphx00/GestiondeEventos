.PHONY: run migrate seed

# Always bind to 0.0.0.0 so both IPv4 and IPv6 clients can connect
run:
	python manage.py runserver 0.0.0.0:8000

migrate:
	python manage.py makemigrations
	python manage.py migrate

seed:
	python manage.py seed_data
