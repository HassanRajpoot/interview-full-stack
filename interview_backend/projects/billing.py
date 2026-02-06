"""
Billing summary for a project. Cached for 30 seconds (performance requirement).
Optimized: 2 TimeLog queries + 1 User query with only().
"""
from django.core.cache import cache
from django.db.models import Sum
from time_logs.models import TimeLog


def invalidate_billing_cache(project_id):
    cache.delete(f"billing_summary_{project_id}")


def get_billing_summary(project):
    cache_key = f"billing_summary_{project.id}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    from django.contrib.auth import get_user_model
    User = get_user_model()

    base_qs = TimeLog.objects.filter(project=project)

    user_agg = list(base_qs.values("user_id").annotate(hours=Sum("hours")))
    total_hours = sum(float(u["hours"]) for u in user_agg)
    total_amount = float(project.billing_rate) * total_hours

    user_ids = [u["user_id"] for u in user_agg]
    users = {
        u.id: (getattr(u, "name", None) or u.email)
        for u in User.objects.filter(id__in=user_ids).only("id", "email")
    }
    hours_by_user = [
        {
            "user_id": str(u["user_id"]),
            "user_name": users.get(u["user_id"], ""),
            "hours": float(u["hours"]),
        }
        for u in user_agg
    ]

    hours_by_date = list(
        base_qs.values("log_date").order_by("log_date").annotate(hours=Sum("hours"))
    )
    hours_by_date = [
        {"date": str(item["log_date"]), "hours": float(item["hours"])}
        for item in hours_by_date
    ]

    summary = {
        "total_hours": round(total_hours, 2),
        "total_amount": round(total_amount, 2),
        "hours_by_user": hours_by_user,
        "hours_by_date": hours_by_date,
    }
    cache.set(cache_key, summary, timeout=30)
    return summary
