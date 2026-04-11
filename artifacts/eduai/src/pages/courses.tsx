import { useListCourses, getListCoursesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Book } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function Courses() {
  const [search, setSearch] = useState("");
  const { data: courses, isLoading } = useListCourses({
    query: {
      queryKey: getListCoursesQueryKey()
    }
  });

  const filteredCourses = courses?.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Course Catalog</h1>
          <p className="text-muted-foreground mt-1">Browse available courses and details.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search courses..." 
            className="pl-9 glass-card border-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses?.map((course, idx) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card className="glass-card border-none h-full hover:-translate-y-1 transition-transform duration-300">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{course.code}</Badge>
                    <Badge variant="outline" className="border-border/50">{course.credits} Credits</Badge>
                  </div>
                  <CardTitle className="text-xl line-clamp-1" title={course.name}>{course.name}</CardTitle>
                  <CardDescription>{course.department}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {course.description || "No description available for this course."}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          
          {filteredCourses?.length === 0 && (
            <div className="col-span-full py-12 text-center opacity-50">
              <Book className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium">No courses found</h3>
              <p>Try adjusting your search query.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
