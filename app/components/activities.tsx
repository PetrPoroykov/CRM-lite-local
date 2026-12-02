import { dateInputValue, moscowDate } from "@/lib/calendar";
import { listActivities, type ActivityOwner } from "@/lib/activities";
import { AddActivity, TaskStatusButton } from "./activity-forms";

const dateLabel = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeZone: "UTC" });

export async function Activities({ owner, id }: { owner: ActivityOwner; id: string }) {
  const items = await listActivities(owner, id);
  const today = moscowDate();
  return <section className="panel">
    <h2>Активности</h2>
    <AddActivity owner={owner} id={id} />
    {items.length ? <ul className="activity-list">
      {items.map((item) => <li key={item.id}>
        <div>
          <span className="muted">
            {item.type === "note" ? "Заметка" : item.done ? "Задача выполнена" : item.dueDate && item.dueDate < today ? "Просрочена" : "Открытая задача"}
            {item.dueDate && <> · <time dateTime={dateInputValue(item.dueDate)}>{dateLabel.format(item.dueDate)}</time></>}
          </span>
          <p>{item.text}</p>
        </div>
        {item.type === "task" && <TaskStatusButton owner={owner} id={id} activityId={item.id} done={item.done === true} />}
      </li>)}
    </ul> : <p className="muted">Активностей пока нет.</p>}
  </section>;
}
