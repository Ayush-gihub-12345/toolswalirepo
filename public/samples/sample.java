import java.util.Map;
import java.util.TreeMap;

public class Sample {
    public static void main(String[] args) {
        Map<String, Integer> steps = new TreeMap<>();
        steps.merge("Monday", 4200, Integer::sum);
        steps.merge("Monday", 800, Integer::sum);
        steps.forEach((day, n) -> System.out.println(day + ": " + n)); // Monday: 5000
    }
}
